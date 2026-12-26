import AudioToolbox
import AVFoundation
import UIKit

struct Cue {
    enum Kind: String { case tick, go, rest, end }
    let time: Date
    let kind: Kind
    let say: String?

    init(time: Date, kind: Kind, say: String? = nil) {
        self.time = time
        self.kind = kind
        self.say = say
    }

    init?(_ json: [String: Any]) {
        guard let ms = json["t"] as? Double, let name = json["k"] as? String, let kind = Kind(rawValue: name) else { return nil }
        self.init(time: Date(timeIntervalSince1970: ms / 1000), kind: kind, say: json["say"] as? String)
    }
}

/// Plays the sounds the page has planned. While sounds are planned it plays silence in between, which is what
/// keeps the app running when the phone is locked. Other music keeps playing and gets quieter around a sound.
final class SoundPlayer: NSObject {
    private let engine = AVAudioEngine()
    private let beeps = AVAudioPlayerNode()
    private let silence = AVAudioPlayerNode()
    private let voice = AVSpeechSynthesizer()
    private let format = AVAudioFormat(standardFormatWithSampleRate: 44_100, channels: 1)!
    private var queue: [Cue] = []
    private var timer: DispatchSourceTimer?
    private var quiet: DispatchWorkItem?
    private var active = false

    override init() {
        super.init()
        for node in [beeps, silence] {
            engine.attach(node)
            engine.connect(node, to: engine.mainMixerNode, format: format)
        }
        let center = NotificationCenter.default
        // Headphones plugged in or out, or a phone call that ended: carry on
        center.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: .main) { [weak self] _ in self?.resume() }
        center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] note in
            let type = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            if type == AVAudioSession.InterruptionType.ended.rawValue { self?.resume() }
        }
    }

    /// Replaces everything that was planned.
    func schedule(_ cues: [Cue]) {
        queue = cues.filter { $0.time.timeIntervalSinceNow > 0 }.sorted { $0.time < $1.time }
        log.notice("planned \(self.queue.count) sounds")
        if !queue.isEmpty {
            start()
            next()
        } else {
            timer?.cancel()
            // Let a sound that is playing right now finish first
            if active { finishSoon() }
        }
    }

    private func next() {
        timer?.cancel()
        guard let cue = queue.first else { return finishSoon() }
        let timer = DispatchSource.makeTimerSource(flags: .strict, queue: .main)
        timer.schedule(wallDeadline: .now() + max(0, cue.time.timeIntervalSinceNow), leeway: .milliseconds(5))
        timer.setEventHandler { [weak self] in
            guard let self else { return }
            self.queue.removeFirst()
            // After a phone call, skip what was missed
            if cue.time.timeIntervalSinceNow > -1.5 { self.play(cue) }
            self.next()
        }
        self.timer = timer
        timer.resume()
    }

    private func play(_ cue: Cue) {
        let late = Int(-cue.time.timeIntervalSinceNow * 1000)
        let background = UIApplication.shared.applicationState == .background
        log.notice("sound \(cue.kind.rawValue, privacy: .public) \(cue.say ?? "", privacy: .public) late \(late) ms, background \(background)")
        duck(true)
        if !engine.isRunning { resume() }
        guard engine.isRunning else { return }
        switch cue.kind {
        case .tick: beep([(700, 0.12)])
        case .go: beep([(1100, 0.7)])
        case .rest: beep([(500, 0.7)])
        case .end: beep([(1100, 0.35), (0, 0.1), (1100, 0.35), (0, 0.1), (1100, 0.35)])
        }
        if cue.kind != .tick { AudioServicesPlaySystemSound(kSystemSoundID_Vibrate) }
        if let text = cue.say, !text.isEmpty {
            let words = AVSpeechUtterance(string: text)
            words.voice = AVSpeechSynthesisVoice(language: "en-US")
            words.preUtteranceDelay = 0.7
            voice.stopSpeaking(at: .immediate)
            voice.speak(words)
        }
        quiet?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.duck(false) }
        quiet = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.6, execute: work)
    }

    // MARK: - Audio

    private func start() {
        if active && engine.isRunning { return }
        active = true
        duck(false)
        resume()
    }

    private func resume() {
        guard active else { return }
        do {
            try AVAudioSession.sharedInstance().setActive(true)
            if !engine.isRunning { try engine.start() }
            silence.stop()
            silence.scheduleBuffer(buffer([(0, 1)]), at: nil, options: .loops)
            silence.play()
            beeps.play()
        } catch {
            log.error("sound did not start: \(String(describing: error), privacy: .public)")
        }
    }

    private func finishSoon() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            guard let self, self.queue.isEmpty, self.active else { return }
            self.active = false
            self.silence.stop()
            self.beeps.stop()
            self.engine.stop()
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
    }

    /// "Playback" is heard in silent mode and when locked. Mixing keeps your own music on.
    private func duck(_ on: Bool) {
        let options: AVAudioSession.CategoryOptions = on ? [.mixWithOthers, .duckOthers] : [.mixWithOthers]
        let session = AVAudioSession.sharedInstance()
        guard session.category != .playback || session.categoryOptions != options else { return }
        do { try session.setCategory(.playback, mode: .default, options: options) } catch {
            log.error("audio category: \(String(describing: error), privacy: .public)")
        }
    }

    private func beep(_ notes: [(Double, Double)]) {
        beeps.scheduleBuffer(buffer(notes), at: nil, options: .interrupts)
        if !beeps.isPlaying { beeps.play() }
    }

    /// Notes are (frequency, seconds); frequency 0 is silence.
    private func buffer(_ notes: [(Double, Double)]) -> AVAudioPCMBuffer {
        let rate = format.sampleRate
        let total = notes.reduce(0) { $0 + Int($1.1 * rate) }
        let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(total))!
        buffer.frameLength = AVAudioFrameCount(total)
        let out = buffer.floatChannelData![0]
        var i = 0
        for (frequency, seconds) in notes {
            let count = Int(seconds * rate)
            for n in 0..<count {
                // Short fade in and out, so it does not click
                let fade = min(1, Double(min(n, count - n)) / (0.008 * rate))
                out[i] = frequency == 0 ? 0 : Float(sin(2 * .pi * frequency * Double(n) / rate) * 0.6 * fade)
                i += 1
            }
        }
        return buffer
    }
}

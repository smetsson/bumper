import ActivityKit
import Foundation

/// Keeps the lock screen card in step with the plan the page sends. The planned sounds keep the app awake while
/// locked, so it can switch the card from "Rest" to "Lift" at the right moment. iOS runs the clock on the card itself.
final class LockScreen {
    struct Step {
        let time: Date
        let kind, head, line, sub: String
        let end, up: Date?

        init?(_ json: [String: Any]) {
            guard let t = json["t"] as? Double, let kind = json["k"] as? String, let head = json["head"] as? String else { return nil }
            func date(_ key: String) -> Date? { (json[key] as? Double).map { Date(timeIntervalSince1970: $0 / 1000) } }
            time = Date(timeIntervalSince1970: t / 1000)
            self.kind = kind
            self.head = head
            line = json["line"] as? String ?? ""
            sub = json["sub"] as? String ?? ""
            end = date("end")
            up = date("up")
        }
    }

    private var steps: [Step] = []
    private var day = ""
    private var timer: DispatchSourceTimer?
    private var activity: Activity<TrainingActivity>?
    private var shown: TrainingActivity.ContentState?
    private var work: Task<Void, Never>?

    init() {
        // A card left over from before the app was closed
        activity = Activity<TrainingActivity>.activities.first
    }

    func show(_ steps: [Step], day: String) {
        self.steps = steps.sorted { $0.time < $1.time }
        self.day = day
        refresh()
    }

    private func refresh() {
        timer?.cancel()
        let now = Date()
        while steps.count > 1, steps[1].time <= now { steps.removeFirst() }
        guard let step = steps.first else { return remove() }
        display(step, now: now)
        guard steps.count > 1 else { return }
        let timer = DispatchSource.makeTimerSource(flags: .strict, queue: .main)
        timer.schedule(wallDeadline: .now() + max(0.01, steps[1].time.timeIntervalSinceNow), leeway: .milliseconds(20))
        timer.setEventHandler { [weak self] in self?.refresh() }
        self.timer = timer
        timer.resume()
    }

    private func display(_ step: Step, now: Date) {
        var state = TrainingActivity.ContentState(kind: step.kind, head: step.head, line: step.line, sub: step.sub, day: day,
                                                  start: now, end: step.end.flatMap { $0 > now ? $0 : nil }, up: step.up)
        // Same rest, planned again: keep its start, so the bar does not jump back to full
        if let shown, shown.kind == state.kind, shown.end == state.end { state.start = shown.start }
        guard state != shown else { return }
        shown = state
        log.notice("lock screen \(state.head, privacy: .public): \(state.line, privacy: .public), \(state.sub, privacy: .public)")
        let content = ActivityContent(state: state, staleDate: nil)
        if let activity, activity.activityState == .active {
            then { await activity.update(content) }
        } else if ActivityAuthorizationInfo().areActivitiesEnabled {
            do { activity = try Activity.request(attributes: TrainingActivity(), content: content) } catch {
                shown = nil
                log.error("lock screen card: \(String(describing: error), privacy: .public)")
            }
        }
    }

    private func remove() {
        shown = nil
        activity = nil
        then { for old in Activity<TrainingActivity>.activities { await old.end(nil, dismissalPolicy: .immediate) } }
    }

    /// One at a time, in order
    private func then(_ job: @escaping () async -> Void) {
        let before = work
        work = Task {
            await before?.value
            await job()
        }
    }
}

import Foundation

/// Keeps a copy of the training data in iCloud and in the app's own files.
/// The page stays the owner of the data; this copy is only read when the page has none.
final class BackupStore {
    var onChange: (() -> Void)?
    private let cloud = NSUbiquitousKeyValueStore.default
    private let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("bumper-backup.json")

    init() {
        NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification,
                                               object: cloud, queue: .main) { [weak self] _ in self?.onChange?() }
        cloud.synchronize()
    }

    func save(_ text: String, sessions: Int) {
        let raw = Data(text.utf8)
        try? raw.write(to: file, options: .atomic)
        // iCloud allows 1 MB in total here, shared by the current and the previous copy
        guard let small = try? (raw as NSData).compressed(using: .zlib) as Data, small.count < 480_000 else {
            return log.error("backup too large for iCloud")
        }
        // A new, emptier plan must not wipe a longer history: keep that one aside
        let old = Int(cloud.longLong(forKey: "sessions"))
        if let data = cloud.data(forKey: "data"), old > sessions, old >= Int(cloud.longLong(forKey: "previousSessions")) {
            cloud.set(data, forKey: "previous")
            cloud.set(Int64(old), forKey: "previousSessions")
        }
        cloud.set(small, forKey: "data")
        cloud.set(Int64(sessions), forKey: "sessions")
        cloud.synchronize()
        log.notice("backup of \(sessions) sessions, \(small.count) bytes")
    }

    /// The copy with the most sessions.
    func best() -> String? {
        let usePrevious = cloud.longLong(forKey: "previousSessions") > cloud.longLong(forKey: "sessions")
        if let data = cloud.data(forKey: usePrevious ? "previous" : "data"),
           let raw = try? (data as NSData).decompressed(using: .zlib) as Data {
            return String(decoding: raw, as: UTF8.self)
        }
        return try? String(contentsOf: file, encoding: .utf8)
    }
}

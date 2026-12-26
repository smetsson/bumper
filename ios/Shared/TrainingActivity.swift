import ActivityKit
import Foundation

/// What the lock screen card shows. Used by the app and by the card itself.
struct TrainingActivity: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        /// rest, lift or done
        var kind: String
        var head: String
        var line: String
        var sub: String
        /// squat, bench, deadlift, build or timer: decides the colour
        var day: String
        var start: Date
        /// Counts down to this
        var end: Date?
        /// Counts up from this
        var up: Date?
    }
}

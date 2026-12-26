import ActivityKit
import SwiftUI
import WidgetKit

@main
struct BumperLiveBundle: WidgetBundle {
    var body: some Widget { TrainingCard() }
}

struct TrainingCard: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: TrainingActivity.self) { context in
            LockCard(state: context.state)
                .activityBackgroundTint(Color(red: 0.07, green: 0.063, blue: 0.059))
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            let state = context.state
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    HStack(spacing: 8) {
                        Plate(state: state).frame(width: 30, height: 30)
                        Text(state.head).font(.headline)
                    }
                    .padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Clock(state: state)
                        .font(.system(size: 32, weight: .black).monospacedDigit())
                        .frame(maxWidth: 110, alignment: .trailing)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(state.line).font(.headline)
                        Text(state.sub).font(.subheadline).foregroundStyle(.secondary)
                        Remaining(state: state).padding(.top, 4)
                    }
                    .lineLimit(1)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 4)
                }
            } compactLeading: {
                Plate(state: state).frame(width: 22, height: 22)
            } compactTrailing: {
                Clock(state: state)
                    .font(.system(size: 15, weight: .bold).monospacedDigit())
                    .foregroundStyle(state.color)
                    .frame(maxWidth: 48, alignment: .trailing)
            } minimal: {
                Plate(state: state).frame(width: 22, height: 22)
            }
        }
    }
}

struct LockCard: View {
    let state: TrainingActivity.ContentState

    var body: some View {
        VStack(spacing: 12) {
            HStack(alignment: .center, spacing: 12) {
                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 7) {
                        Plate(state: state).frame(width: 18, height: 18)
                        Text(state.head).font(.subheadline.weight(.bold)).foregroundStyle(state.color)
                    }
                    Text(state.line).font(.title3.weight(.heavy)).lineLimit(2).minimumScaleFactor(0.7)
                    if !state.sub.isEmpty {
                        Text(state.sub).font(.subheadline).foregroundStyle(.white.opacity(0.7)).lineLimit(1).minimumScaleFactor(0.8)
                    }
                }
                Spacer(minLength: 0)
                Clock(state: state)
                    .font(.system(size: 50, weight: .black).monospacedDigit())
                    .frame(maxWidth: 150, alignment: .trailing)
            }
            Remaining(state: state)
        }
        .foregroundStyle(.white)
        .padding(18)
    }
}

/// The countdown. iOS keeps it running, also when the app sleeps.
struct Clock: View {
    let state: TrainingActivity.ContentState

    var body: some View {
        Group {
            if let end = state.end, end > state.start {
                Text(timerInterval: state.start...end, countsDown: true, showsHours: false)
            } else if let up = state.up {
                Text(timerInterval: up...up.addingTimeInterval(3 * 3600), countsDown: false, showsHours: false)
            } else {
                Text(state.kind == "lift" ? "Go" : state.kind == "done" ? "✓" : "–")
            }
        }
        .multilineTextAlignment(.trailing)
        .lineLimit(1)
        .minimumScaleFactor(0.5)
    }
}

struct Remaining: View {
    let state: TrainingActivity.ContentState

    var body: some View {
        if let end = state.end, end > state.start {
            ProgressView(timerInterval: state.start...end, countsDown: true, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                .tint(state.color)
        }
    }
}

/// A small competition plate in the colour of the day
struct Plate: View {
    let state: TrainingActivity.ContentState

    var body: some View {
        GeometryReader { box in
            let size = min(box.size.width, box.size.height)
            ZStack {
                Circle().fill(state.plate)
                Circle().strokeBorder(.black.opacity(0.3), lineWidth: size * 0.07).padding(size * 0.17)
                Circle().fill(Color(white: 0.85)).padding(size * 0.32)
                Circle().fill(.black).padding(size * 0.42)
            }
            .frame(width: size, height: size)
        }
        .aspectRatio(1, contentMode: .fit)
    }
}

extension TrainingActivity.ContentState {
    var plate: Color {
        switch day {
        case "bench": Color(red: 0.08, green: 0.32, blue: 0.82)
        case "deadlift": Color(red: 1, green: 0.78, blue: 0.1)
        case "build": Color(red: 0.04, green: 0.48, blue: 0.28)
        default: Color(red: 0.81, green: 0.12, blue: 0.18)
        }
    }

    /// The same hue, readable on black
    var color: Color {
        switch day {
        case "bench": Color(red: 0.53, green: 0.7, blue: 1)
        case "deadlift": Color(red: 1, green: 0.82, blue: 0.3)
        case "build": Color(red: 0.33, green: 0.83, blue: 0.58)
        default: Color(red: 1, green: 0.48, blue: 0.49)
        }
    }
}

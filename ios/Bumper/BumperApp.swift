import SwiftUI

@main
struct BumperApp: App {
    var body: some Scene {
        WindowGroup {
            WebScreen()
                .ignoresSafeArea()
                .background(Color(red: 0.07, green: 0.063, blue: 0.059))
                .preferredColorScheme(.dark)
        }
    }
}

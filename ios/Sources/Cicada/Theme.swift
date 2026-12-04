import SwiftUI

enum Ink {
    static let ground = Color(red: 0xF8 / 255, green: 0xFA / 255, blue: 0xFC / 255)
    static let ink = Color(red: 0x0B / 255, green: 0x11 / 255, blue: 0x20 / 255)
    static let accent = Color(red: 0x0F / 255, green: 0x76 / 255, blue: 0x6E / 255)
    static let accentText = Color(red: 0x0B / 255, green: 0x5F / 255, blue: 0x59 / 255)
    static let secondary = Color(red: 0x5A / 255, green: 0x5F / 255, blue: 0x6B / 255)
    static let tertiary = Color(red: 0x6B / 255, green: 0x70 / 255, blue: 0x80 / 255)
    static let line = Color(red: 0xE2 / 255, green: 0xE4 / 255, blue: 0xE9 / 255)
    static let accentWash = Color(red: 0xE6 / 255, green: 0xFA / 255, blue: 0xF8 / 255)
    static let ok = Color(red: 0x2F / 255, green: 0x9E / 255, blue: 0x5B / 255)
    static let link = Color(red: 0x0F / 255, green: 0x76 / 255, blue: 0x6E / 255)
}

enum SpeakerInk {
    private static let pairs: [(ink: UInt32, tint: UInt32)] = [
        (0x1F4E8C, 0xDCE7F7), (0x8A3A16, 0xF6E2D6), (0x1E6B45, 0xDDEFE4), (0x5B3A8C, 0xE9E1F5), (0x3F434C, 0xE7E9EE),
    ]
    private static func pair(_ number: Int) -> (ink: UInt32, tint: UInt32) { pairs[(max(1, number) - 1) % pairs.count] }
    static func ink(_ number: Int) -> Color { Color(hex: pair(number).ink) }
    static func tint(_ number: Int) -> Color { Color(hex: pair(number).tint) }
}

extension Color {
    init(hex: UInt32) {
        self.init(red: Double(hex >> 16 & 0xFF) / 255, green: Double(hex >> 8 & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
    }
}

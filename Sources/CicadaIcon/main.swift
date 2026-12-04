import AppKit

let background = NSColor(srgbRed: 0.043, green: 0.067, blue: 0.125, alpha: 1)
let ink = NSColor(srgbRed: 0.043, green: 0.067, blue: 0.125, alpha: 1)

enum CicadaLogo {
    static let ink = rgb(0x0B1120)
    static let white = CGColor(gray: 1, alpha: 1)
    static let scale: CGFloat = 100.0 / 1024.0

    static func rgb(_ hex: UInt32, _ alpha: CGFloat = 1) -> CGColor {
        CGColor(srgbRed: CGFloat(hex >> 16 & 0xFF) / 255, green: CGFloat(hex >> 8 & 0xFF) / 255,
                blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
    }
    static func gradient(_ stops: [(UInt32, CGFloat)], at locations: [CGFloat]) -> CGGradient {
        CGGradient(colorsSpace: CGColorSpace(name: CGColorSpace.sRGB), colors: stops.map { rgb($0.0, $0.1) } as CFArray,
                   locations: locations)!
    }
    static func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
        CGPoint(x: x * scale, y: y * scale)
    }
    static func circle(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ r: CGFloat) {
        c.addEllipse(in: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r))
    }

    static func bubbles() -> (CGPath, CGPath) {
        let back = CGMutablePath()
        back.move(to: p(520, 238))
        back.addLine(to: p(732, 238))
        back.addCurve(to: p(852, 358), control1: p(798, 238), control2: p(852, 292))
        back.addLine(to: p(852, 478))
        back.addCurve(to: p(732, 598), control1: p(852, 544), control2: p(798, 598))
        back.addLine(to: p(692, 598))
        back.addLine(to: p(750, 710))
        back.addLine(to: p(600, 598))
        back.addLine(to: p(520, 598))
        back.addCurve(to: p(400, 478), control1: p(454, 598), control2: p(400, 544))
        back.addLine(to: p(400, 358))
        back.addCurve(to: p(520, 238), control1: p(400, 292), control2: p(454, 238))
        back.closeSubpath()

        let front = CGMutablePath()
        front.move(to: p(292, 386))
        front.addLine(to: p(520, 386))
        front.addCurve(to: p(640, 506), control1: p(586, 386), control2: p(640, 440))
        front.addLine(to: p(640, 618))
        front.addCurve(to: p(520, 738), control1: p(640, 684), control2: p(586, 738))
        front.addLine(to: p(280, 738))
        front.addLine(to: p(188, 824))
        front.addLine(to: p(210, 678))
        front.addCurve(to: p(174, 596), control1: p(188, 658), control2: p(174, 629))
        front.addLine(to: p(174, 506))
        front.addCurve(to: p(292, 386), control1: p(174, 440), control2: p(228, 386))
        front.closeSubpath()
        return (back, front)
    }

    static func fill(_ c: CGContext, _ path: CGPath, _ stops: [(UInt32, CGFloat)], from: CGPoint, to: CGPoint) {
        c.saveGState()
        c.addPath(path)
        c.clip()
        c.drawLinearGradient(gradient(stops, at: [0, 1]), start: from, end: to, options: [])
        c.restoreGState()
    }

    static func drawIcon(_ c: CGContext, unit: CGFloat) {
        c.saveGState()
        c.addPath(CGPath(roundedRect: CGRect(x: 0, y: 0, width: 100, height: 100),
                         cornerWidth: p(224, 0).x, cornerHeight: p(0, 224).y, transform: nil))
        c.clip()
        c.drawLinearGradient(gradient([(0x0B1120, 1), (0x192A40, 1)], at: [0, 1]),
                             start: .zero, end: CGPoint(x: 100, y: 100), options: [])

        let (back, front) = bubbles()
        c.saveGState()
        c.setShadow(offset: CGSize(width: 0, height: 2.8), blur: 3.6, color: rgb(0x020617, 0.55))
        c.setFillColor(rgb(0x020617))
        c.addPath(back); c.fillPath()
        c.addPath(front); c.fillPath()
        c.restoreGState()

        fill(c, back, [(0xD3C4FF, 1), (0x9B7CFF, 1)], from: p(520, 238), to: p(852, 598))
        fill(c, front, [(0x8DF0EA, 1), (0x3FC8C3, 1)], from: p(174, 386), to: p(640, 738))

        c.setFillColor(ink)
        for x in [CGFloat(330), 414, 498] { circle(c, p(x, 562).x, p(x, 562).y, p(26, 0).x) }
        c.fillPath()
        c.restoreGState()
    }

    static func drawTemplate(_ c: CGContext, color: CGColor) {
        let (back, front) = bubbles()
        c.saveGState()
        c.setFillColor(color)
        c.addPath(back); c.fillPath()
        c.addPath(front); c.fillPath()
        c.setBlendMode(.clear)
        for x in [CGFloat(330), 414, 498] { circle(c, p(x, 562).x, p(x, 562).y, p(26, 0).x) }
        c.fillPath()
        c.restoreGState()
    }
}

func render(_ px: Int, dev: Bool, ios: Bool = false) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
                               bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let s = CGFloat(px) / 1024
    let body = ios ? NSRect(x: -80 * s, y: -80 * s, width: 1184 * s, height: 1184 * s) : NSRect(x: 100 * s, y: 100 * s, width: 824 * s, height: 824 * s)
    let squircle = ios ? NSBezierPath(rect: NSRect(x: 0, y: 0, width: 1024 * s, height: 1024 * s))
        : NSBezierPath(roundedRect: body, xRadius: 185 * s, yRadius: 185 * s)
    if !ios {
        let shadow = NSShadow()
        shadow.shadowBlurRadius = 20 * s
        shadow.shadowOffset = NSSize(width: 0, height: -8 * s)
        shadow.shadowColor = NSColor.black.withAlphaComponent(0.25)
        shadow.set()
    }
    background.setFill()
    squircle.fill()
    NSShadow().set()

    let c = NSGraphicsContext.current!.cgContext
    c.saveGState()
    c.translateBy(x: body.minX, y: body.maxY)
    c.scaleBy(x: body.width / 100, y: -body.height / 100)
    CicadaLogo.drawIcon(c, unit: body.width / 100)
    c.restoreGState()

    if dev {
        NSGraphicsContext.saveGraphicsState()
        squircle.addClip()
        ink.setFill()
        let band = ios ? NSRect(x: 0, y: 0, width: 1024 * s, height: 190 * s) : NSRect(x: body.minX, y: body.minY, width: body.width, height: 170 * s)
        band.fill()
        let font = NSFont.systemFont(ofSize: 110 * s, weight: .heavy)
        let text = NSAttributedString(string: "DEV", attributes: [
            .font: font, .foregroundColor: NSColor.white, .kern: 14 * s,
        ])
        let size = text.size()
        text.draw(at: NSPoint(x: band.midX - size.width / 2 + 7 * s, y: band.minY + (band.height - size.height) / 2 + 6 * s))
        NSGraphicsContext.restoreGraphicsState()
    }
    NSGraphicsContext.restoreGraphicsState()
    if ios, let image = rep.cgImage,
       let opaque = CGContext(data: nil, width: px, height: px, bitsPerComponent: 8, bytesPerRow: 0,
                              space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) {
        opaque.draw(image, in: CGRect(x: 0, y: 0, width: px, height: px))
        if let flat = opaque.makeImage() { return NSBitmapImageRep(cgImage: flat).representation(using: .png, properties: [:])! }
    }
    return rep.representation(using: .png, properties: [:])!
}

let args = Array(CommandLine.arguments.dropFirst())
let dev = args.contains("--dev")
if let i = args.firstIndex(of: "--ios"), i + 1 < args.count {
    try render(1024, dev: dev, ios: true).write(to: URL(fileURLWithPath: args[i + 1]))
    exit(0)
}
let out = URL(fileURLWithPath: args.first { $0 != "--dev" } ?? "AppIcon.iconset")
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
for size in [16, 32, 128, 256, 512] {
    try render(size, dev: dev).write(to: out.appendingPathComponent("icon_\(size)x\(size).png"))
    try render(size * 2, dev: dev).write(to: out.appendingPathComponent("icon_\(size)x\(size)@2x.png"))
}

import Foundation
import Vision
import ImageIO

// Local OCR only. The caller decides how to inspect the text. Never log it publicly.
struct Reading: Codable {
    let file: String
    let lines: [String]
    let size: [Int]
}
var output: [Reading] = []
for path in CommandLine.arguments.dropFirst() {
    let url = URL(fileURLWithPath: path)
    guard let image = CGImageSourceCreateWithURL(url as CFURL, nil),
          let frame = CGImageSourceCreateImageAtIndex(image, 0, nil)
    else { throw CocoaError(.fileReadCorruptFile) }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["en-US", "zh-Hans"]
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(cgImage: frame, options: [:]).perform([request])
    let words = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
    output.append(Reading(file: url.lastPathComponent, lines: words, size: [frame.width, frame.height]))
}
FileHandle.standardOutput.write(try JSONEncoder().encode(output))

// がくふ（JSON）を macOS の GM おんげんで ならして WAV に する（オフライン）
// つかいかた: swift scripts/play_notes.swift notes.json out.wav
import AVFoundation

struct Note: Decodable { let t: Double; let d: Double; let p: UInt8; let v: UInt8 }
struct Part: Decodable { let program: UInt8; let drum: Bool; let gain: Float; let pan: Float; let notes: [Note] }
struct Song: Decodable { let seconds: Double; let parts: [Part] }

func fail(_ m: String) -> Never { FileHandle.standardError.write((m + "\n").data(using: .utf8)!); exit(1) }

let args = CommandLine.arguments
guard args.count == 3 else { fail("usage: swift play_notes.swift notes.json out.wav") }
let bank = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")
do {
  let song = try JSONDecoder().decode(Song.self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
  let engine = AVAudioEngine()
  let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 2)!
  try engine.enableManualRenderingMode(.offline, format: format, maximumFrameCount: 128)
  var samplers: [AVAudioUnitSampler] = []
  for p in song.parts {
    let s = AVAudioUnitSampler()
    engine.attach(s)
    engine.connect(s, to: engine.mainMixerNode, format: format)
    s.volume = p.gain
    s.pan = p.pan
    samplers.append(s)
  }
  try engine.start()
  for (p, s) in zip(song.parts, samplers) {
    try s.loadSoundBankInstrument(at: bank, program: p.program, bankMSB: p.drum ? 0x78 : 0x79, bankLSB: 0)
  }
  struct Ev { let f: Int64; let on: Bool; let part: Int; let p: UInt8; let v: UInt8 }
  var evs: [Ev] = []
  for (i, p) in song.parts.enumerated() {
    for n in p.notes {
      evs.append(Ev(f: Int64(n.t * 44100), on: true, part: i, p: n.p, v: n.v))
      evs.append(Ev(f: Int64((n.t + n.d) * 44100), on: false, part: i, p: n.p, v: 0))
    }
  }
  evs.sort { $0.f != $1.f ? $0.f < $1.f : (!$0.on && $1.on) }
  let total = Int64(song.seconds * 44100)
  let settings: [String: Any] = [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 2, AVLinearPCMBitDepthKey: 16]
  let file = try AVAudioFile(forWriting: URL(fileURLWithPath: args[2]), settings: settings)
  let buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: 128)!
  var pos: Int64 = 0
  var k = 0
  while pos < total {
    while k < evs.count && evs[k].f <= pos {
      let e = evs[k]
      if e.on { samplers[e.part].startNote(e.p, withVelocity: e.v, onChannel: 0) } else { samplers[e.part].stopNote(e.p, onChannel: 0) }
      k += 1
    }
    let st = try engine.renderOffline(AVAudioFrameCount(min(128, total - pos)), to: buf)
    guard st == .success else { fail("render failed: \(st.rawValue)") }
    try file.write(from: buf)
    pos += Int64(buf.frameLength)
  }
  print("played \(evs.count / 2) notes")
} catch { fail("play_notes: \(error)") }

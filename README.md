<p align="center">
  <a href="https://safaksahinn.github.io/logic-design-web/"><img src="docs/img/banner.png" alt="Logic Design Studio" width="900"></a>
</p>

<p align="center">
  <a href="https://github.com/SafakSahinn/logic-design-studio/releases"><img src="https://img.shields.io/badge/version-5.0.0-2563EB" alt="Version 5.0.0"></a>
  <a href="#license"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-1E40AF" alt="License: GPL-3.0-or-later"></a>
  <a href="#requirements"><img src="https://img.shields.io/badge/platform-Windows%20x64%20%7C%20Web-60A5FA" alt="Platform: Windows x64 and Web"></a>
  <a href="https://safaksahinn.github.io/logic-design-web/"><img src="https://img.shields.io/badge/web-live-2563EB" alt="Web version: live"></a>
</p>

<p align="center">
  <b>English</b> · <a href="BENIOKU.md">Türkçe</a>
</p>

---

# Logic Design Studio

* **Table of contents**
  * [Features](#features)
    * [The processor down to gates, and a 2D GPU](#the-processor-down-to-gates-and-a-2d-gpu)
  * [Screenshots](#screenshots)
  * [Requirements](#requirements)
  * **[Download](#download)**
    * [Web version](#web-version)
    * [Desktop (Windows)](#desktop-windows)
  * [For developers](#for-developers)
    * [Building from source](#building-from-source)
    * [Tests](#tests)
    * [Project layout](#project-layout)
  * [License](#license)

---

## Features

`Logic Design Studio` is software for designing and simulating digital logic circuits, from a single gate up to a
small system-on-chip, and for taking the same design onto a real FPGA board.
It is [free and open-source](#license) and runs as a [Windows desktop application](#desktop-windows) or
[in the browser](#web-version).

Project highlights:

* **Schematic editor:** orthogonal wiring, branching from any point on a wire, tunnels, multiple sheets, undo/redo,
  light and dark themes, export to PNG and SVG.
* **Simulation with three timing modes:**
  * *Unit delay*: every part is evaluated in one step.
  * *Part delays*: each part switches after its own propagation delay, so glitches and races become visible,
    with optional random delay noise.
  * *Fast*: combinational logic settles at once for the quickest runs.

  Oscillating circuits are detected and stopped.
* **Compiled gate island (experimental, new in 5.0):** in the *Fast* mode a large gate-level circuit's gates and
  D flip-flops can run as one compiled block. In the browser it runs on its JavaScript backend; the desktop app
  also builds it to WebAssembly with its bundled clang
  ([more below](#the-processor-down-to-gates-and-a-2d-gpu)). Turn it on in *Settings → Preferences → Performance*.
* **Large part library (193 parts):**
  * inputs: switches, buttons, clock, DIP switch, keypad, keyboard, joystick, real-time clock;
  * gates, PLA, tri-state buffers, transistors and transmission gates;
  * arithmetic: adders, multiplier, divider, comparator, shifter, ALU;
  * memory: flip-flops, registers, counters, shift registers, RAM, dual-port RAM, ROM;
  * outputs: LEDs, 7-segment and hex displays, LED bar, dot matrix, RGB LED, buzzer, tone generator, RGB video
    screen, TTY terminal;
  * **85 TTL 74xx chips**, with their real pinouts and propagation delays.
* **Subcircuits:** package a circuit as your own IC and draw its symbol in the appearance editor.
* **Analysis suite:**
  * truth table (CSV export), Karnaugh map solver with minimal SOP, synthesis from a truth table or Boolean
    expression;
  * timing diagram (chronogram) with VCD export for GTKWave;
  * logic analyzer and oscilloscope;
  * circuit statistics with CMOS transistor count;
  * automatic test vectors and testbench runner.
* **HDL:**
  * generate Verilog or VHDL and a matching testbench from any circuit;
  * describe parts in VHDL, Verilog, BLIF or Tcl.
* **A processor built from gates:** a single-cycle RV32I processor built from logic gates and D flip-flops only,
  programmed in C / C++ in the browser, with a game console and a **2D GPU made of gates** (new in 5.0).
* **System-on-chip parts:**
  * RV32IM and Nios II processors with a built-in assembler and ELF loading;
  * bus, memory, DMA, PIO, VGA and JTAG UART peripherals.
* **FPGA flow:**
  * map pins to **34 boards** (Basys 3, Nexys A7, PYNQ-Z2, DE-series and more), with a design-rule check;
  * build with Vivado, Quartus or ISE, or with the open-source flows (Yosys, nextpnr for ECP5 and Xilinx 7-series);
  * program the board with openFPGALoader;
  * in the web version, Yosys and nextpnr-ecp5 run in the browser (WebAssembly).
* **Tools:** number base converter, memory hex editor, Telnet terminal.
* **Interface in English and Turkish.**

### The processor down to gates, and a 2D GPU

The gate-level presets (category *v3 (gate level, preview)*) rebuild the RV32I template's eight unit chips from
1-bit gates, D flip-flops and splitters only: *RV32I Processor at Gate Level*, *RV32I Game Console at Gate Level*
and the privileged variants with CSRs and interrupts. Open any unit and go down level by level to the gates. The
C / C++ program window and its samples work with them as with the template.

**Speed.** Version 5.0 adds the **compiled gate island** (*Settings → Preferences → Performance → Compiled gate
island*, experimental, off by default). In the *Fast* mode it runs the circuit's flat gates and D flip-flops as one
compiled block; the results are the same at the end of every clock tick. In this web edition the island runs on its
JavaScript backend. The desktop app builds it to WebAssembly in the background with its bundled clang; measured
there on the gate-level game console running Snake: 9.3 kHz headless with the plain kernel (4.0.0), 26.8 kHz
headless with the island on WebAssembly, 24.8 kHz in the desktop app. Set the console's clock to *Global* to run it
past its own 2 kHz.

**A 2D GPU made of gates.** The *RV32I Game Console + 2D GPU at Gate Level* preset (`rv32i_gate_gpu2d`) puts a
graphics chip on slot 1 of the console's [expansion bus](docs/expansion-bus.md). The chip, `GPU2D`, is 2,627 gates
and 489 D flip-flops. It fills rectangles, draws Bresenham lines, draws 8 × 8 one-bit sprites and fills triangles on
the 32 × 32 screen by itself, one pixel a clock cycle, while the CPU runs on. One store sends a shape (a triangle
takes two), so clearing the screen costs the CPU one store instead of 1,024. `#include "gpu2d.h"` gives `gpu_rect`,
`gpu_line`, `gpu_fill`, `gpu_sprite_load`, `gpu_sprite`, `gpu_triangle` and `gpu_wait`; the program window's
*2D GPU* sample uses them. How to program it and how it is built, block by block: [docs/gpu2d.md](docs/gpu2d.md).

**A 3D transform chip made of gates.** `XFORM3D` sits on slot 2 of the same console. The CPU sends it a rotation
matrix; the chip rotates and projects the points with a sequential shift-and-add multiplier and a sequential divider,
and the 2D GPU fills the triangles. The chip is 717 gates and 240 D flip-flops. One vertex takes 103 clock cycles:
eye = M v + T on one shared adder, then the perspective divide onto the 32 × 32 screen, with an OFF flag for points
too near or off the screen. `#include "xform3d.h"` gives `xform_rotate` (the matrix from three angles, a sine table
in C), `xform_translate`, `xform_vertex` and `xform_depth`; the program window's *Gate Cube* sample spins a cube
with both chips. How to program it and how it is built: [docs/xform3d.md](docs/xform3d.md).

---

## Screenshots

<p align="center">
  <img src="docs/img/screenshot-logo.png" alt="A pixel clock, a 16-bit address counter and a 64K x 12 ROM drawing the Logic Design Studio logo on a 320 x 80 RGB video screen" width="900">
  <br><sub>A real circuit draws the logo: a pixel clock steps a 16-bit address counter, a 64K × 12 ROM holds the picture and a 320 × 80 RGB video screen paints it pixel by pixel.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-soc.png" alt="RV32IM processor on a SoC bus with memory and a VGA screen showing the Mandelbrot set it computed" width="900">
  <br><sub>RV32IM SoC: an assembly program computes the Mandelbrot set in fixed-point arithmetic and writes it to the VGA frame buffer; register file and execution trace on the left.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-ttl-clock.png" alt="Digital clock built from 74192 counters, 7447 decoders, a 7408 and six seven-segment displays" width="900">
  <br><sub>A 24-hour digital clock from real 7400-series chips: six 74192 BCD counters, six 7447 decoders and a 7408 for the 6 and 24 resets.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-fsm.png" alt="Finite state machine designer with a three-phase traffic light and its solved flip-flop equations" width="900">
  <br><sub>FSM designer: a traffic light as a state table; the D flip-flop and output equations are solved and the circuit is drawn on the canvas.</sub>
</p>

<p align="center">
  <img src="docs/img/screenshot-fpga.png" alt="FPGA board map with the TTL digital clock mapped on the six seven-segment displays of a DE10-Lite" width="900">
  <br><sub>FPGA flow: the TTL clock goes to Verilog and its six displays are mapped on the HEX0–HEX5 displays of a Terasic DE10-Lite.</sub>
</p>

---

## Requirements

| Edition | Needs |
| --- | --- |
| Desktop | Windows 10 or 11, 64-bit. Installed with a setup `.exe` (NSIS installer). |
| Web | A current Chrome, Edge or Firefox. The in-browser FPGA tools are downloaded on first use (Yosys ≈ 80 MB, nextpnr-ecp5 ≈ 170 MB). |
| FPGA vendor flows (optional) | Vivado, Quartus Prime / Quartus II 13.0 or ISE installed on the same machine (desktop only). |

---

## Download

### Web version

Open **[safaksahinn.github.io/logic-design-web](https://safaksahinn.github.io/logic-design-web/)**. Nothing to
install; this repository is the source of that site.

### Desktop (Windows)

The desktop edition has its own repository,
[logic-design-studio](https://github.com/SafakSahinn/logic-design-studio). Download
`Logic.Design.Studio-Kurulum-5.0.0.exe` from its
[Releases](https://github.com/SafakSahinn/logic-design-studio/releases) page and run the installer. The installer also ships a trimmed LLVM toolchain (clang + ld.lld, about 192 MB) for the C / C++ program window and the compiled gate island's WebAssembly build, so no separate compiler is needed.

---

## For developers

### Building from source

The project uses React 19, TypeScript and Vite. You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/SafakSahinn/logic-design-web.git
cd logic-design-web
npm install

npm run dev             # run in the browser (Vite dev server)
npm run build           # build into dist/
npm run preview         # serve the built dist/ locally
npm run deploy          # build and publish dist/ to GitHub Pages
```

### Tests

```bash
npm run test:engine     # simulation engine regression tests
npm run test:fast-diff  # compares the fast mode against the reference engine
npm run test:v5-gpu2d   # the gate-level 2D GPU against its clock-by-clock model
npm run test:v5-xform3d # the gate-level 3D transform against its clock-by-clock model
npm run test:preset-layout  # no two parts or labels of an example circuit overlap
npm run bench           # simulation speed benchmark
npm run lint
```

### Project layout

| Folder | Contents |
| --- | --- |
| `src/components` | Editor, canvas and panels |
| `src/parts` | One module per part (drawing, simulation, HDL) |
| `src/utils` | Simulation engine and shared helpers |
| `src/netlist` | Netlist engine for HDL and BLIF parts |
| `src/hdl` | Verilog / VHDL generation and parsing |
| `src/soc` | Processors, assemblers, ELF loader and peripherals |
| `src/kernel` | Compiled fast-mode simulation kernel; `src/kernel/island`: the compiled gate island |
| `src/presets/rv32i` | The RV32I template, game console, gate-level processor and GPU, generated in code |
| `toolchain/rv32i` | `crt0`, linker script, `lds.h`, `gpu2d.h`, `xform3d.h` and runtime for the template |
| `src/fpga` | Boards, pin mapping, design-rule check, build flows |
| `src/tools` | External and WebAssembly tool runners |
| `src/i18n` | Translations (English, Turkish) |
| `electron` | Desktop shell |
| `tests` | Regression tests and benchmarks |

---

## License

Logic Design Studio is licensed under the
[GNU General Public License v3.0 or later](LICENSE).

Most FPGA board definitions in `src/fpga/boards` come from
[Logisim-evolution](https://github.com/logisim-evolution/logisim-evolution) (GPL-3.0) and use its board file
format. Their sources and the boards written for this project are listed in
[`src/fpga/boards/NOTICE.md`](src/fpga/boards/NOTICE.md).

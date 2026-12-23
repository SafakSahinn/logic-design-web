(function(){var e=`MIT License

Copyright (c) 2026 Logic Design Studio Team

The files in this folder (crt0.S, lds-rv32i.ld, lds-rt.c, lds.h) are linked into the programs you build for the
RV32I template. They are under this license, not the GPL of the rest of Logic Design Studio, so a program built
with them is yours to license as you like.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
`,t='# RV32I toolchain files\r\n\r\nC and C++ programs for the RV32I template (`src/presets/rv32i`) are built with clang and lld from LLVM, plus the\r\nsmall files in this folder. These files are under the MIT license (see `LICENSE`), not the GPL of the rest of the\r\napp, so the programs you build with them are yours.\r\n\r\n| File | What it does |\r\n| --- | --- |\r\n| `crt0.S` | Start-up code: sets the stack, clears `.bss`, runs the global constructors (`.init_array`), calls `main` and writes its return value to EXIT. |\r\n| `lds-rv32i.ld` | Linker script. `.text` goes to the ROM at 0. `.rodata`, `.init_array`, `.data`, `.bss` and the stack go to the RAM at `0x1000_0000`. |\r\n| `lds-rt.c` | Run-time functions, because RV32I has no M extension: 32 and 64-bit multiply and divide, 64-bit shifts, `memcpy`, `memmove`, `memset`, `memcmp`, `strlen`, `lds_vprintf` (the formatter of `printf`), and the C++ stubs. |\r\n| `lds.h` | The template\'s I/O: `putchar`, `puts`, `print`, `print_int`, `print_hex`, `printf`, `out`, `out_decimal`, `switches`, `cycles`, `exit`. The game console\'s I/O: `draw_pixel`, `fill_rect`, `clear_screen`, `read_input`, `read_input_raw`, `play_tone`, `stop_tone`, and the timing helpers `wait_until`, `wait_cycles`, `frame_wait`. The expansion bus: `EXP_BASE`, `EXP_CS(n)`, `EXP_REG(n, r)`, `expansion_write`, `expansion_read`. |\r\n| `g3d.h` | The game console\'s 3D graphics chip: `g3d_clear`, `g3d_colour`, `g3d_rot` (and `_x` / `_y` / `_z`), `g3d_scale`, `g3d_pos` (and `_x` / `_y` / `_z`), `g3d_draw`, `g3d_vertex`, `g3d_triangle`, `g3d_present`, `g3d_cmd`, the shape, mode and command constants and `G3D_RGB`. |\r\n| `uart.h` | The UART on the expansion bus (the RV32I + UART Terminal preset, slot 0): `uart_putc`, `uart_getc`, `uart_poll`, `uart_flush`, `uart_puts`, `uart_gets`, and, included before `lds.h`, `putchar` / `printf` on the UART and `getchar`. |\r\n| `vga_text.h` | The VGA text controller on the expansion bus (the RV32I + VGA Text preset, slots 4-7): `vga_put`, `vga_print`, `vga_print_uint`, `vga_clear`, `vga_clear_row`, `vga_scroll`, `vga_cursor`, `vga_cursor_style`, the 16 colours. |\r\n| `tilesprite.h` | The tile and sprite graphics processor on the expansion bus (the RV32I + Tile & Sprite preset, slot 2): `ts_poke`, `ts_peek`, `ts_write`, `ts_fill`, `ts_color`, `ts_palette`, `ts_tile`, `ts_map`, `ts_sprite`, `ts_sprite_move`, `ts_scroll`, `ts_frame`, `ts_wait_frame`, `ts_wait_vblank`. |\r\n| `string.h` | Declarations of the memory and string functions in `lds-rt.c`. |\r\n| `new`, `initializer_list`, `utility` | The few C++ library headers a freestanding program needs: placement `new` (and `std::launder`), `std::initializer_list`, and `std::move`, `std::forward`, `std::swap`. |\r\n| `build.json` | The compiler flags. The app and the tests both read this file. |\r\n\r\n## Memory map\r\n\r\nThe template is Harvard: the core fetches instructions from the ROM, and loads and stores reach only the RAM and\r\nthe MMIO. That is why read-only data lives in the RAM. The loader writes the RAM image straight into the RAM, so\r\n`crt0` needs no copy loop.\r\n\r\n| Address | Size | What |\r\n| --- | --- | --- |\r\n| `0x0000_0000` | 64 KB | ROM: code |\r\n| `0x1000_0000` | 64 KB | RAM: data, then the stack from the top down |\r\n| `0xF000_0000` | | MMIO: `+0` OUT, `+4` TTY, `+8` switches, `+C` cycle counter, `+10` EXIT (address bit 12 = 0) |\r\n| `0xF000_1000` | 4 KB | The expansion bus (address bit 12 = 1): slot n (chip select `EXP_CSn`) at `0xF000_1000 + 0x200 * n`, n = 0..7, each up to 128 word registers. A slot with no peripheral reads 0 and ignores stores. See [the expansion bus guide](../../docs/expansion-bus.md). |\r\n\r\nThe RV32I Game Console preset adds three registers. On the plain template a write to them does nothing and a read\r\ngives undefined bits.\r\n\r\n| Register | Read | Write |\r\n| --- | --- | --- |\r\n| `+14` VIDEO | the screen size, `width \\| height << 8` (32 x 32) | one pixel: `colour << 16 \\| y << 8 \\| x`, 16 colours (`LDS_BLACK` ... `LDS_WHITE`) |\r\n| `+18` INPUT / TONE | the buttons LEFT, RIGHT, UP, DOWN, A, B in bits 0-5, the joystick X in bits 11:8 and Y in 15:12 | the buzzer: bit 4 on, bits 3:0 the note |\r\n| `+1C` CLEAR | 0 | blanks the screen |\r\n\r\nIt also has a 3D graphics chip (the "3D GPU" part, 128 x 128, 16-bit RGB 5-6-5 colours) on the write side of `+C`,\r\nthe cycle counter\'s register: a load there still reads `cycles()`, and a store gives the chip one command on the\r\nclock edge, the command in bits 19:16 and its argument in bits 15:0 (`g3d.h`). The MMIO register number was address\r\nbits 4:2 then, so `+C` was the one register a store left unused; it stays there, so programs built for it run\r\nunchanged. On the plain template the store does nothing.\r\n\r\nThe MMIO register number is now address bits 6:2: 32 registers, `+00` to `+7C`. `+20` to `+7C` (registers 8 to 31)\r\nare free for registers of your own on the top sheet: a write there does nothing and a read gives undefined bits until\r\nsomething is wired to them. Address bits 27:13 of the MMIO region are not decoded: the built-in registers repeat every\r\n128 bytes while bit 12 is 0, and the expansion window repeats every 4 KB while it is 1. Use the addresses above.\r\n\r\nOne instruction takes one clock cycle, and the circuit runs a few thousand of them a second. A game should draw only\r\nthe cells that change and take its pace from `cycles()`.\r\n\r\n## Building by hand\r\n\r\n```sh\r\nclang --target=riscv32-unknown-elf -march=rv32i -mabi=ilp32 -ffreestanding -nostdlib \\\r\n  -ffunction-sections -fdata-sections -fuse-ld=lld -Wl,--gc-sections -Wall -O2 \\\r\n  -I toolchain/rv32i -T toolchain/rv32i/lds-rv32i.ld \\\r\n  toolchain/rv32i/crt0.S toolchain/rv32i/lds-rt.c main.c -o main.elf\r\n```\r\n\r\nFor C++ sources, add `-fno-exceptions -fno-rtti -fno-threadsafe-statics`.\r\n\r\n## C++\r\n\r\nA program is C++ when any of its sources ends in `.cc`, `.cpp` or `.cxx`; C and C++ files can be mixed (a C\r\nfunction called from C++ needs `extern "C"` on its declaration). The build adds `-fno-exceptions -fno-rtti\r\n-fno-threadsafe-statics` and uses clang\'s default standard, C++17. This is the subset that works:\r\n\r\n| Works | How |\r\n| --- | --- |\r\n| Classes, inheritance, constructors and destructors, references, namespaces, operator overloading | as usual |\r\n| Constructors of globals and `static` members | `crt0` runs `.init_array` before `main`, in declaration order within a file (`__attribute__((init_priority(N)))` orders them across files) |\r\n| Function-local `static` objects | built on first use, guarded by a plain flag (one thread, so no lock) |\r\n| Virtual functions, pure virtual classes, virtual destructors | a call to a pure or deleted virtual function ends the program with exit code -1 |\r\n| Templates, `constexpr`, `auto`, `enum class`, `static_assert`, structured bindings, `if constexpr` | compile-time features, no run-time support needed |\r\n| Lambdas, with or without captures | a lambda is an ordinary object; pass it to a template parameter (there is no `std::function`). A lambda without captures converts to a function pointer. |\r\n| `std::initializer_list`, range-for over a braced list | `#include <initializer_list>` |\r\n| `std::move`, `std::forward`, `std::swap` | `#include <utility>` |\r\n| Objects in static storage built later | placement new: `#include <new>`, then `new (room) Thing(...)` in an `alignas(Thing) unsigned char room[sizeof(Thing)]` |\r\n\r\nWhat does not work: exceptions (`throw`, `try`), RTTI (`dynamic_cast`, `typeid`), the heap (`new T` without a place,\r\n`delete` of such an object: the link fails with an undefined `operator new`), threads, and the rest of the C++\r\nstandard library (`std::vector`, `std::string`, `std::function`, `<iostream>`, `<algorithm>`, ...). `<cstdint>` and\r\n`<cstddef>` are not there either; include `<stdint.h>` and `<stddef.h>`.\r\n\r\n## Limits\r\n\r\n- There is no C library: no `malloc`, no `scanf`, no floating-point `printf`. Use the functions in `lds.h` (its `printf` handles integers, characters and strings).\r\n- In C++, write `int main()`. `lds.h` declares it `extern "C"`, so `crt0` can call it.\r\n- C++ has no exceptions, no RTTI and no heap (see above). `operator delete` is an empty stub. Destructors of globals never run, because the program ends at EXIT.\r\n- Division by zero and `INT_MIN / -1` give the RISC-V M extension results: `x / 0 = -1`, `x % 0 = x`.\r\n',n=`{\r
  "comment": "How a C / C++ program for the RV32I template is built: clang <common> <cxx if any C++ source> <optimization> -I<this folder> -T <linkerScript> <runtime...> <sources...> -o <out.elf>. Read by the desktop app (electron/rv32iCompiler.cjs), by the web edition's WebAssembly clang (src/tools/rv32iClang/core.ts) and by tests/rv32i-c.",\r
  "common": [\r
    "--target=riscv32-unknown-elf",\r
    "-march=rv32i",\r
    "-mabi=ilp32",\r
    "-ffreestanding",\r
    "-nostdlib",\r
    "-ffunction-sections",\r
    "-fdata-sections",\r
    "-fuse-ld=lld",\r
    "-Wl,--gc-sections",\r
    "-Wall"\r
  ],\r
  "cxx": ["-fno-exceptions", "-fno-rtti", "-fno-threadsafe-statics"],\r
  "optimization": "-O2",\r
  "linkerScript": "lds-rv32i.ld",\r
  "runtime": ["crt0.S", "lds-rt.c"],\r
  "headers": ["lds.h", "string.h", "g3d.h", "uart.h", "vga_text.h", "tilesprite.h", "new", "initializer_list", "utility"]\r
}\r
`,r=`/* SPDX-License-Identifier: MIT
 * Start-up code for the RV32I template: sets the stack, clears .bss, runs the global constructors (C++), calls
 * main(0, 0) and writes its return value to EXIT, which halts the core. */

  .equ LDS_EXIT, 0xF0000010

  .section .text.start, "ax"
  .globl _start
_start:
  la sp, __stack_top

  la t0, __bss_start
  la t1, __bss_end
1:
  bgeu t0, t1, 2f
  sw zero, 0(t0)
  addi t0, t0, 4
  j 1b
2:

  la s0, __init_array_start
  la s1, __init_array_end
3:
  bgeu s0, s1, 4f
  lw t0, 0(s0)
  jalr t0
  addi s0, s0, 4
  j 3b
4:

  li a0, 0
  li a1, 0
  call main

/* void _exit(int code) / exit(int code): writes the code to EXIT; the core halts there */
  .globl _exit
  .globl exit
_exit:
exit:
  li t0, LDS_EXIT
  sw a0, 0(t0)
5:
  j 5b
`,i=`/* SPDX-License-Identifier: MIT\r
 * g3d.h: the 3D graphics chip of the RV32I Game Console in Logic Design Studio.\r
 *\r
 * The chip sits on the write side of MMIO +0x0C (the cycle counter's register: a load there still reads cycles()).\r
 * Each store gives it one command on the clock edge: the command in bits 19:16, its argument in bits 15:0. One\r
 * command is one store, one clock cycle. On the plain RV32I template a store there does nothing.\r
 *\r
 * The chip keeps a drawing state (colour, rotation, size, position) and two pictures: the one being drawn (the\r
 * back buffer) and the one on its screen. g3d_clear() starts a new picture, g3d_draw() / g3d_triangle() add to it\r
 * with the current state, and g3d_present() shows it; the screen never shows a picture half drawn.\r
 *\r
 * Numbers: positions and vertices are signed 8.8 fixed point (G3D_ONE = 256 = 1.0; X right, Y up, Z away from the\r
 * viewer), the size unsigned 8.8 (256 = 1.0: a shape of size 1.0 at the origin spans half the screen), angles\r
 * 0..255 for a full turn (64 = 90 degrees). Colours are 16-bit RGB 5-6-5 (G3D_RGB(r, g, b) from 8-bit parts).\r
 *\r
 * A typical frame:\r
 *   g3d_clear(G3D_BLACK);\r
 *   g3d_colour(G3D_RGB(255, 0, 255));\r
 *   g3d_rot(angle, 2 * angle, 0);\r
 *   g3d_pos(0, 0, 0);\r
 *   g3d_draw(G3D_CUBE, G3D_SHADED);\r
 *   g3d_present();\r
 */\r
#ifndef LDS_G3D_H\r
#define LDS_G3D_H\r
\r
#include "lds.h"\r
\r
#ifdef __cplusplus\r
extern "C" {\r
#endif\r
\r
#define LDS_G3D LDS_REG(0x0C)\r
\r
/* The commands (bits 19:16 of a store) */\r
enum {\r
  G3D_NOP = 0,\r
  G3D_CMD_CLEAR = 1,  /* a new picture, filled with colour DATA */\r
  G3D_CMD_COLOUR = 2, /* drawing colour = DATA */\r
  G3D_CMD_ROT_X = 3,  /* rotation about X = DATA bits 7:0 (rotated about X, then Y, then Z) */\r
  G3D_CMD_ROT_Y = 4,\r
  G3D_CMD_ROT_Z = 5,\r
  G3D_CMD_SCALE = 6, /* size = DATA, unsigned 8.8 */\r
  G3D_CMD_POS_X = 7, /* position = DATA, signed 8.8 */\r
  G3D_CMD_POS_Y = 8,\r
  G3D_CMD_POS_Z = 9,\r
  G3D_CMD_DRAW = 10,     /* draws a shape: DATA bits 2:0 the shape, bits 5:4 the mode */\r
  G3D_CMD_VERTEX_X = 11, /* latches X of a vertex (signed 8.8) */\r
  G3D_CMD_VERTEX_Y = 12, /* latches Y */\r
  G3D_CMD_VERTEX_Z = 13, /* pushes the vertex (X, Y, DATA as Z); the chip keeps the last three */\r
  G3D_CMD_TRIANGLE = 14, /* draws the last three vertices: mode in bits 5:4, bit 6 one-sided */\r
  G3D_CMD_PRESENT = 15   /* shows the picture */\r
};\r
\r
/* Shapes of g3d_draw(), each of size 1.0 around its centre */\r
enum { G3D_TRIANGLE = 0, G3D_SQUARE = 1, G3D_PYRAMID = 2, G3D_CUBE = 3 };\r
\r
/* Drawing modes: lit from the upper left, one flat colour, every edge, the edges of the visible faces only */\r
enum { G3D_SHADED = 0, G3D_SOLID = 1, G3D_WIRE = 2, G3D_WIRE_VISIBLE = 3 };\r
\r
/* 1.0 in 8.8 fixed point, and a quarter / half / full turn in angle steps */\r
#define G3D_ONE 256\r
#define G3D_QUARTER 64\r
#define G3D_HALF 128\r
#define G3D_TURN 256\r
\r
/* A 16-bit RGB 5-6-5 colour from 8-bit red, green and blue */\r
#define G3D_RGB(r, g, b) ((((unsigned int)(r) & 0xf8u) << 8) | (((unsigned int)(g) & 0xfcu) << 3) | (((unsigned int)(b) & 0xffu) >> 3))\r
#define G3D_BLACK 0x0000u\r
#define G3D_WHITE 0xffffu\r
#define G3D_RED 0xf800u\r
#define G3D_GREEN 0x07e0u\r
#define G3D_BLUE 0x001fu\r
#define G3D_YELLOW 0xffe0u\r
#define G3D_CYAN 0x07ffu\r
#define G3D_MAGENTA 0xf81fu\r
#define G3D_ORANGE 0xfd20u\r
#define G3D_NAVY 0x0008u\r
\r
/* One command: \`cmd\` 0..15 with the 16-bit argument \`data\` (one store) */\r
static inline void g3d_cmd(unsigned int cmd, unsigned int data) { LDS_G3D = ((cmd & 0xfu) << 16) | (data & 0xffffu); }\r
\r
/* Starts a new picture filled with \`colour\` */\r
static inline void g3d_clear(unsigned int colour) { g3d_cmd(G3D_CMD_CLEAR, colour); }\r
\r
/* The colour the next shapes are drawn in */\r
static inline void g3d_colour(unsigned int colour) { g3d_cmd(G3D_CMD_COLOUR, colour); }\r
\r
/* The rotation about X, Y and Z (0..255 a full turn each; applied X first, then Y, then Z) */\r
static inline void g3d_rot(unsigned int x, unsigned int y, unsigned int z) {\r
  g3d_cmd(G3D_CMD_ROT_X, x & 0xffu);\r
  g3d_cmd(G3D_CMD_ROT_Y, y & 0xffu);\r
  g3d_cmd(G3D_CMD_ROT_Z, z & 0xffu);\r
}\r
static inline void g3d_rot_x(unsigned int a) { g3d_cmd(G3D_CMD_ROT_X, a & 0xffu); }\r
static inline void g3d_rot_y(unsigned int a) { g3d_cmd(G3D_CMD_ROT_Y, a & 0xffu); }\r
static inline void g3d_rot_z(unsigned int a) { g3d_cmd(G3D_CMD_ROT_Z, a & 0xffu); }\r
\r
/* The size, unsigned 8.8 (G3D_ONE = 1.0) */\r
static inline void g3d_scale(unsigned int size) { g3d_cmd(G3D_CMD_SCALE, size); }\r
\r
/* The position, signed 8.8 each (X right, Y up, Z away from the viewer; the eye is 4.0 in front of 0) */\r
static inline void g3d_pos(int x, int y, int z) {\r
  g3d_cmd(G3D_CMD_POS_X, (unsigned int)x);\r
  g3d_cmd(G3D_CMD_POS_Y, (unsigned int)y);\r
  g3d_cmd(G3D_CMD_POS_Z, (unsigned int)z);\r
}\r
static inline void g3d_pos_x(int x) { g3d_cmd(G3D_CMD_POS_X, (unsigned int)x); }\r
static inline void g3d_pos_y(int y) { g3d_cmd(G3D_CMD_POS_Y, (unsigned int)y); }\r
static inline void g3d_pos_z(int z) { g3d_cmd(G3D_CMD_POS_Z, (unsigned int)z); }\r
\r
/* Draws \`shape\` (G3D_TRIANGLE ... G3D_CUBE) in \`mode\` (G3D_SHADED ...) with the current colour, rotation, size and\r
   position */\r
static inline void g3d_draw(unsigned int shape, unsigned int mode) { g3d_cmd(G3D_CMD_DRAW, (shape & 7u) | ((mode & 3u) << 4)); }\r
\r
/* Pushes a vertex of a triangle of your own (signed 8.8 each); the chip keeps the last three */\r
static inline void g3d_vertex(int x, int y, int z) {\r
  g3d_cmd(G3D_CMD_VERTEX_X, (unsigned int)x);\r
  g3d_cmd(G3D_CMD_VERTEX_Y, (unsigned int)y);\r
  g3d_cmd(G3D_CMD_VERTEX_Z, (unsigned int)z);\r
}\r
\r
/* Draws the last three vertices as a triangle in \`mode\` with the current transform; \`one_sided\` hides it while its\r
   back faces the viewer (its front is the side from which the vertices run clockwise) */\r
static inline void g3d_triangle(unsigned int mode, int one_sided) { g3d_cmd(G3D_CMD_TRIANGLE, ((mode & 3u) << 4) | (one_sided ? 0x40u : 0u)); }\r
\r
/* Shows the picture drawn since g3d_clear() */\r
static inline void g3d_present(void) { g3d_cmd(G3D_CMD_PRESENT, 0); }\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#endif\r
`,a=`// SPDX-License-Identifier: MIT\r
// <initializer_list> for the RV32I template: what \`{1, 2, 3}\` becomes when a function takes std::initializer_list,\r
// and what a range-for over a braced list needs. The compiler fills it in: a pointer to the items and their count.\r
#ifndef LDS_INITIALIZER_LIST\r
#define LDS_INITIALIZER_LIST\r
\r
#include <stddef.h>\r
\r
namespace std {\r
template <typename T>\r
class initializer_list {\r
  const T *items_;\r
  size_t count_;\r
  // only the compiler builds a non-empty list\r
  constexpr initializer_list(const T *items, size_t count) noexcept : items_(items), count_(count) {}\r
\r
 public:\r
  using value_type = T;\r
  using reference = const T &;\r
  using const_reference = const T &;\r
  using size_type = size_t;\r
  using iterator = const T *;\r
  using const_iterator = const T *;\r
\r
  constexpr initializer_list() noexcept : items_(nullptr), count_(0) {}\r
  constexpr size_t size() const noexcept { return count_; }\r
  constexpr const T *begin() const noexcept { return items_; }\r
  constexpr const T *end() const noexcept { return items_ + count_; }\r
};\r
\r
template <typename T>\r
constexpr const T *begin(initializer_list<T> list) noexcept {\r
  return list.begin();\r
}\r
template <typename T>\r
constexpr const T *end(initializer_list<T> list) noexcept {\r
  return list.end();\r
}\r
}  // namespace std\r
\r
#endif\r
`,o=`/* SPDX-License-Identifier: MIT\r
 * lds-rt.c: the run-time support the compiler calls on RV32I (no M extension, no C library).\r
 *   multiplication and division: __mulsi3, __divsi3, __udivsi3, __modsi3, __umodsi3 and the 64-bit\r
 *     __muldi3, __divdi3, __udivdi3, __moddi3, __umoddi3. Division by zero and INT_MIN / -1 give what the RISC-V M\r
 *     extension gives: x / 0 = -1 (all ones), x % 0 = x, INT_MIN / -1 = INT_MIN, INT_MIN % -1 = 0.\r
 *   64-bit shifts: __ashldi3, __lshrdi3, __ashrdi3\r
 *   memory and strings (declared in string.h): memcpy, memmove, memset, memcmp, strlen\r
 *   formatted output: lds_vprintf, the formatter behind lds.h's printf\r
 *   C++: __cxa_atexit (destructors of globals never run: the program ends at EXIT), __cxa_pure_virtual,\r
 *     __cxa_deleted_virtual, __dso_handle, an empty operator delete (no heap)\r
 * No function here uses * / % on its own type: the compiler would turn them into calls back to these. */\r
#include <stddef.h>\r
#include <stdint.h>\r
\r
/* An empty barrier in the loops below: keeps the optimizer from turning them back into memcpy / memset calls */\r
#define LDS_KEEP_LOOP() __asm__ volatile("" ::: "memory")\r
\r
/* ---- 32-bit ---- */\r
\r
uint32_t __mulsi3(uint32_t a, uint32_t b) {\r
  uint32_t r = 0;\r
  while (b) {\r
    if (b & 1u) r += a;\r
    a <<= 1;\r
    b >>= 1;\r
  }\r
  return r;\r
}\r
\r
static uint32_t udivmod32(uint32_t n, uint32_t d, uint32_t *rem) {\r
  if (d == 0) {\r
    *rem = n;\r
    return 0xffffffffu;\r
  }\r
  uint32_t q = 0, r = 0;\r
  for (int i = 31; i >= 0; i--) {\r
    r = (r << 1) | ((n >> i) & 1u);\r
    if (r >= d) {\r
      r -= d;\r
      q |= 1u << i;\r
    }\r
  }\r
  *rem = r;\r
  return q;\r
}\r
\r
uint32_t __udivsi3(uint32_t n, uint32_t d) {\r
  uint32_t r;\r
  return udivmod32(n, d, &r);\r
}\r
\r
uint32_t __umodsi3(uint32_t n, uint32_t d) {\r
  uint32_t r;\r
  udivmod32(n, d, &r);\r
  return r;\r
}\r
\r
int32_t __divsi3(int32_t n, int32_t d) {\r
  if (d == 0) return -1;\r
  uint32_t un = n < 0 ? 0u - (uint32_t)n : (uint32_t)n;\r
  uint32_t ud = d < 0 ? 0u - (uint32_t)d : (uint32_t)d;\r
  uint32_t r;\r
  uint32_t q = udivmod32(un, ud, &r);\r
  return (int32_t)((n < 0) != (d < 0) ? 0u - q : q);\r
}\r
\r
int32_t __modsi3(int32_t n, int32_t d) {\r
  if (d == 0) return n;\r
  uint32_t un = n < 0 ? 0u - (uint32_t)n : (uint32_t)n;\r
  uint32_t ud = d < 0 ? 0u - (uint32_t)d : (uint32_t)d;\r
  uint32_t r;\r
  udivmod32(un, ud, &r);\r
  return (int32_t)(n < 0 ? 0u - r : r);\r
}\r
\r
/* ---- 64-bit ---- */\r
\r
uint64_t __ashldi3(uint64_t a, int b) {\r
  uint32_t lo = (uint32_t)a, hi = (uint32_t)(a >> 32);\r
  b &= 63;\r
  if (b == 0) return a;\r
  if (b >= 32) {\r
    hi = lo << (b - 32);\r
    lo = 0;\r
  } else {\r
    hi = (hi << b) | (lo >> (32 - b));\r
    lo <<= b;\r
  }\r
  return ((uint64_t)hi << 32) | lo;\r
}\r
\r
uint64_t __lshrdi3(uint64_t a, int b) {\r
  uint32_t lo = (uint32_t)a, hi = (uint32_t)(a >> 32);\r
  b &= 63;\r
  if (b == 0) return a;\r
  if (b >= 32) {\r
    lo = hi >> (b - 32);\r
    hi = 0;\r
  } else {\r
    lo = (lo >> b) | (hi << (32 - b));\r
    hi >>= b;\r
  }\r
  return ((uint64_t)hi << 32) | lo;\r
}\r
\r
int64_t __ashrdi3(int64_t a, int b) {\r
  uint32_t lo = (uint32_t)a;\r
  int32_t hi = (int32_t)(a >> 32);\r
  b &= 63;\r
  if (b == 0) return a;\r
  if (b >= 32) {\r
    lo = (uint32_t)(hi >> (b - 32));\r
    hi >>= 31;\r
  } else {\r
    lo = (lo >> b) | ((uint32_t)hi << (32 - b));\r
    hi >>= b;\r
  }\r
  return (int64_t)(((uint64_t)(uint32_t)hi << 32) | lo);\r
}\r
\r
uint64_t __muldi3(uint64_t a, uint64_t b) {\r
  uint64_t r = 0;\r
  while (b) {\r
    if (b & 1u) r += a;\r
    a <<= 1;\r
    b >>= 1;\r
  }\r
  return r;\r
}\r
\r
static uint64_t udivmod64(uint64_t n, uint64_t d, uint64_t *rem) {\r
  if (d == 0) {\r
    *rem = n;\r
    return ~(uint64_t)0;\r
  }\r
  uint64_t q = 0, r = 0;\r
  for (int i = 63; i >= 0; i--) {\r
    r = (r << 1) | ((n >> i) & 1u);\r
    if (r >= d) {\r
      r -= d;\r
      q |= (uint64_t)1 << i;\r
    }\r
  }\r
  *rem = r;\r
  return q;\r
}\r
\r
uint64_t __udivdi3(uint64_t n, uint64_t d) {\r
  uint64_t r;\r
  return udivmod64(n, d, &r);\r
}\r
\r
uint64_t __umoddi3(uint64_t n, uint64_t d) {\r
  uint64_t r;\r
  udivmod64(n, d, &r);\r
  return r;\r
}\r
\r
int64_t __divdi3(int64_t n, int64_t d) {\r
  if (d == 0) return -1;\r
  uint64_t un = n < 0 ? 0u - (uint64_t)n : (uint64_t)n;\r
  uint64_t ud = d < 0 ? 0u - (uint64_t)d : (uint64_t)d;\r
  uint64_t r;\r
  uint64_t q = udivmod64(un, ud, &r);\r
  return (int64_t)((n < 0) != (d < 0) ? 0u - q : q);\r
}\r
\r
int64_t __moddi3(int64_t n, int64_t d) {\r
  if (d == 0) return n;\r
  uint64_t un = n < 0 ? 0u - (uint64_t)n : (uint64_t)n;\r
  uint64_t ud = d < 0 ? 0u - (uint64_t)d : (uint64_t)d;\r
  uint64_t r;\r
  udivmod64(un, ud, &r);\r
  return (int64_t)(n < 0 ? 0u - r : r);\r
}\r
\r
/* ---- memory and strings ---- */\r
\r
void *memcpy(void *dst, const void *src, size_t n) {\r
  unsigned char *d = (unsigned char *)dst;\r
  const unsigned char *s = (const unsigned char *)src;\r
  if ((((uintptr_t)d | (uintptr_t)s) & 3u) == 0) {\r
    for (; n >= 4; n -= 4, d += 4, s += 4) {\r
      *(uint32_t *)d = *(const uint32_t *)s;\r
      LDS_KEEP_LOOP();\r
    }\r
  }\r
  for (; n; n--) {\r
    *d++ = *s++;\r
    LDS_KEEP_LOOP();\r
  }\r
  return dst;\r
}\r
\r
void *memmove(void *dst, const void *src, size_t n) {\r
  unsigned char *d = (unsigned char *)dst;\r
  const unsigned char *s = (const unsigned char *)src;\r
  if (d == s || n == 0) return dst;\r
  if (d < s || d >= s + n) return memcpy(dst, src, n);\r
  while (n) {\r
    n--;\r
    d[n] = s[n];\r
    LDS_KEEP_LOOP();\r
  }\r
  return dst;\r
}\r
\r
void *memset(void *dst, int c, size_t n) {\r
  unsigned char *d = (unsigned char *)dst;\r
  uint32_t b = (uint8_t)c;\r
  if (((uintptr_t)d & 3u) == 0) {\r
    uint32_t w = b | (b << 8) | (b << 16) | (b << 24);\r
    for (; n >= 4; n -= 4, d += 4) {\r
      *(uint32_t *)d = w;\r
      LDS_KEEP_LOOP();\r
    }\r
  }\r
  for (; n; n--) {\r
    *d++ = (unsigned char)b;\r
    LDS_KEEP_LOOP();\r
  }\r
  return dst;\r
}\r
\r
int memcmp(const void *a, const void *b, size_t n) {\r
  const unsigned char *p = (const unsigned char *)a, *q = (const unsigned char *)b;\r
  for (; n; n--, p++, q++) {\r
    if (*p != *q) return *p < *q ? -1 : 1;\r
  }\r
  return 0;\r
}\r
\r
size_t strlen(const char *s) {\r
  const char *p = s;\r
  while (*p) {\r
    p++;\r
    LDS_KEEP_LOOP();\r
  }\r
  return (size_t)(p - s);\r
}\r
\r
/* ---- formatted output ---- */\r
\r
/* Decimal digits of u into buf, the most significant first; returns how many. By subtraction, not division: a\r
 * division costs a few hundred cycles on RV32I without M, a digit here at most nine subtractions. */\r
static int lds_dec(char *buf, uint32_t u) {\r
  static const uint32_t pow10[10] = {1000000000u, 100000000u, 10000000u, 1000000u, 100000u, 10000u, 1000u, 100u, 10u, 1u};\r
  int n = 0;\r
  for (int i = 0; i < 10; i++) {\r
    char d = '0';\r
    while (u >= pow10[i]) {\r
      u -= pow10[i];\r
      d++;\r
    }\r
    if (d != '0' || n || i == 9) buf[n++] = d;\r
  }\r
  return n;\r
}\r
\r
/* Hex digits of u into buf without leading zeros (at least one); \`digits\` gives the case */\r
static int lds_hex(char *buf, uint32_t u, const char *digits) {\r
  int n = 0;\r
  for (int s = 28; s >= 0; s -= 4) {\r
    unsigned int d = (u >> s) & 15u;\r
    if (d || n || s == 0) buf[n++] = digits[d];\r
  }\r
  return n;\r
}\r
\r
/*\r
 * printf's formatter: writes \`fmt\` through \`put\`, one character a call, and returns how many it wrote.\r
 * Conversions %d %i %u %x %X %c %s %p %%, a field width, the flags '-' (left) and '0' (zeros); 'l' and 'h' are\r
 * accepted and ignored (int and long are both 32 bits). No floating point.\r
 */\r
int lds_vprintf(int (*put)(int), const char *fmt, __builtin_va_list ap) {\r
  int count = 0;\r
  while (*fmt) {\r
    char c = *fmt++;\r
    if (c != '%') {\r
      put(c);\r
      count++;\r
      continue;\r
    }\r
    int left = 0, zero = 0, width = 0;\r
    for (;; fmt++) {\r
      if (*fmt == '-') left = 1;\r
      else if (*fmt == '0') zero = 1;\r
      else break;\r
    }\r
    while (*fmt >= '0' && *fmt <= '9') width = (width << 3) + (width << 1) + (*fmt++ - '0');\r
    while (*fmt == 'l' || *fmt == 'h') fmt++;\r
    c = *fmt;\r
    if (c) fmt++;\r
    char buf[12];\r
    const char *s = buf;\r
    const char *prefix = "";\r
    int len = 0;\r
    switch (c) {\r
      case 'd':\r
      case 'i': {\r
        int v = __builtin_va_arg(ap, int);\r
        if (v < 0) prefix = "-";\r
        len = lds_dec(buf, v < 0 ? 0u - (uint32_t)v : (uint32_t)v);\r
        break;\r
      }\r
      case 'u':\r
        len = lds_dec(buf, __builtin_va_arg(ap, unsigned int));\r
        break;\r
      case 'x':\r
        len = lds_hex(buf, __builtin_va_arg(ap, unsigned int), "0123456789abcdef");\r
        break;\r
      case 'X':\r
        len = lds_hex(buf, __builtin_va_arg(ap, unsigned int), "0123456789ABCDEF");\r
        break;\r
      case 'p': {\r
        uint32_t u = (uint32_t)__builtin_va_arg(ap, void *);\r
        prefix = "0x";\r
        for (int k = 0; k < 8; k++) buf[k] = "0123456789abcdef"[(u >> (28 - 4 * k)) & 15u];\r
        len = 8;\r
        break;\r
      }\r
      case 'c':\r
        buf[0] = (char)__builtin_va_arg(ap, int);\r
        len = 1;\r
        break;\r
      case 's':\r
        s = __builtin_va_arg(ap, const char *);\r
        if (!s) s = "(null)";\r
        while (s[len]) len++;\r
        break;\r
      case '%':\r
        buf[0] = '%';\r
        len = 1;\r
        break;\r
      default: /* not a conversion (or the format ended): written as it stands */\r
        buf[0] = '%';\r
        buf[1] = c;\r
        len = c ? 2 : 1;\r
        break;\r
    }\r
    int plen = 0;\r
    while (prefix[plen]) plen++;\r
    int pad = width - len - plen;\r
    if (!left && !zero)\r
      for (; pad > 0; pad--, count++) put(' ');\r
    for (int k = 0; k < plen; k++, count++) put(prefix[k]);\r
    if (!left && zero)\r
      for (; pad > 0; pad--, count++) put('0');\r
    for (int k = 0; k < len; k++, count++) put(s[k]);\r
    for (; pad > 0; pad--, count++) put(' ');\r
  }\r
  return count;\r
}\r
\r
/* ---- C++ ---- */\r
\r
void *__dso_handle = 0;\r
\r
int __cxa_atexit(void (*fn)(void *), void *arg, void *dso) {\r
  (void)fn;\r
  (void)arg;\r
  (void)dso;\r
  return 0;\r
}\r
\r
__attribute__((noreturn)) void exit(int code);\r
\r
/* A call to a pure virtual function: ends the program with code -1 */\r
void __cxa_pure_virtual(void) { exit(-1); }\r
\r
/* A call to a deleted virtual function (\`virtual void f() = delete;\`): ends the program with code -1 */\r
void __cxa_deleted_virtual(void) { exit(-1); }\r
\r
/* operator delete(void *) and operator delete(void *, size_t): a class with a virtual destructor refers to them.\r
 * There is no heap, so they do nothing; weak, so a program with its own allocator can define them. */\r
__attribute__((weak)) void _ZdlPv(void *p) { (void)p; }\r
__attribute__((weak)) void _ZdlPvj(void *p, size_t n) {\r
  (void)p;\r
  (void)n;\r
}\r
`,s=`/* SPDX-License-Identifier: MIT
 * Linker script for the RV32I template (Harvard: the core fetches from the ROM, loads and stores go to the RAM).
 *   ROM 0x0000_0000 64 KB: code only (the data bus cannot read it)
 *   RAM 0x1000_0000 64 KB: read-only data, constructors, data, .bss and the stack (from the top, downwards)
 * The loader writes the RAM image straight into the RAM (and again on reset), so there is no copy loop. */
OUTPUT_ARCH(riscv)
ENTRY(_start)

MEMORY
{
  ROM (rx)  : ORIGIN = 0x00000000, LENGTH = 64K
  RAM (rwx) : ORIGIN = 0x10000000, LENGTH = 64K
}

SECTIONS
{
  .text : {
    KEEP(*(.text.start))
    *(.text .text.*)
  } > ROM

  .rodata : ALIGN(4) {
    *(.rodata .rodata.* .srodata .srodata.*)
  } > RAM

  .init_array : ALIGN(4) {
    __init_array_start = .;
    KEEP(*(SORT_BY_INIT_PRIORITY(.init_array.*) SORT_BY_INIT_PRIORITY(.ctors.*)))
    KEEP(*(.init_array .ctors))
    __init_array_end = .;
  } > RAM

  .data : ALIGN(4) {
    *(.data .data.* .sdata .sdata.*)
  } > RAM

  .bss (NOLOAD) : ALIGN(4) {
    __bss_start = .;
    *(.sbss .sbss.* .bss .bss.* COMMON)
    . = ALIGN(4);
    __bss_end = .;
  } > RAM

  __stack_top = ORIGIN(RAM) + LENGTH(RAM);
  /* at least 1 KB left for the stack */
  ASSERT(__bss_end + 1024 <= __stack_top, "the program's data does not fit in the 64 KB RAM")

  /DISCARD/ : {
    *(.eh_frame .eh_frame_hdr .gcc_except_table .fini_array .dtors .comment .note .note.*)
  }
}
`,c=`/* SPDX-License-Identifier: MIT\r
 * lds.h: the I/O of the RV32I template in Logic Design Studio.\r
 *\r
 * Memory map: ROM 0x0000_0000 (code), RAM 0x1000_0000 (data and stack, 64 KB), MMIO 0xF000_0000:\r
 *   +0x00 OUT       8 hex digits (write; reads back)\r
 *   +0x04 TTY       write a character to the terminal\r
 *   +0x08 SWITCHES  read the 8 switches\r
 *   +0x0C CYCLES    read the clock cycles since reset\r
 *   +0x10 EXIT      write the exit code: the core halts (returning from main does this too)\r
 * The game console (the "RV32I Game Console" preset) adds, in registers the plain template leaves unused (there a\r
 * write does nothing and a read gives undefined bits):\r
 *   +0x14 VIDEO     write (colour << 16) | (y << 8) | x: one pixel of the 32 x 32 screen (16 colours, LDS_BLACK..)\r
 *                   read: the screen size, width | (height << 8)\r
 *   +0x18 INPUT     read: the buttons in bits 0-5 (BTN_LEFT ... BTN_B), the joystick X in bits 11:8, Y in 15:12\r
 *                   (1..15 each, 8 when centred; Y grows downwards)\r
 *         TONE      write: bit 4 sounds the buzzer, bits 3:0 the note (0 C4, 1 D4 ... 7 C5 ... 14 C6)\r
 *   +0x1C CLEAR     write: blanks the screen (on the clock edge, as a pixel write)\r
 *   +0x0C G3D       write: one command of the 3D graphics chip (cmd << 16 | data; see g3d.h); a load still reads CYCLES\r
 * The register number is address bits 6:2: +0x20 ... +0x7C (registers 8-31) are free for registers of your own\r
 * (LDS_REG(offset)). The registers above answer only while address bit 12 is 0. Both the template and the game console have an expansion\r
 * bus for peripherals you build yourself at 0xF000_1000 (EXP_BASE): eight chip-select slots of 512 bytes,\r
 * EXP_CS(n) = 0xF000_1000 + 0x200 * n, each up to 128 word registers (EXP_REG(n, r)); see "expansion bus" below and\r
 * docs/expansion-bus.md.\r
 * The built-in chips attached through the expansion bus have headers of their own: uart.h (UART + Terminal, and\r
 * putchar / getchar / printf on the UART), vga_text.h (VGA text controller), tilesprite.h (tile and sprite chip).\r
 * One instruction takes one clock cycle, and the circuit runs a few thousand of them a second: draw only what changed\r
 * and pace a game with cycles() (wait_until, frame_wait), not with loops counted by hand.\r
 */\r
#ifndef LDS_H\r
#define LDS_H\r
\r
#include "string.h"\r
\r
#ifdef __cplusplus\r
extern "C" {\r
/* crt0 calls main by its C name; freestanding C++ would otherwise mangle it. In C++ write \`int main()\`. */\r
int main();\r
#endif\r
\r
#define LDS_MMIO_BASE 0xF0000000u\r
#define LDS_REG(offset) (*(volatile unsigned int *)(LDS_MMIO_BASE + (offset)))\r
#define LDS_OUT LDS_REG(0x00)\r
#define LDS_TTY LDS_REG(0x04)\r
#define LDS_SWITCHES LDS_REG(0x08)\r
#define LDS_CYCLES LDS_REG(0x0C)\r
#define LDS_EXIT LDS_REG(0x10)\r
#define LDS_VIDEO LDS_REG(0x14)\r
#define LDS_INPUT LDS_REG(0x18)\r
#define LDS_TONE LDS_REG(0x18)\r
#define LDS_CLEAR LDS_REG(0x1C)\r
\r
/* ---- expansion bus: peripherals of your own on the connector's slots CS0..CS7 ----\r
 * A store to slot n puts the word on EXP_WD, the register number (address bits 8:2) on EXP_A and raises EXP_CSn and\r
 * EXP_WR for one clock cycle; a load raises EXP_CSn and EXP_RD and reads the word the peripheral drives on EXP_Qn\r
 * (0 from a slot with nothing on it). Use 32-bit accesses: the byte enables (EXP_BE) are there for a peripheral that\r
 * wants SB / SH, but a load always reads the whole word from EXP_Qn. */\r
#define EXP_BASE 0xF0001000u\r
#define EXP_SLOTS 8\r
#define EXP_SLOT_SIZE 0x200u\r
/* The base address of slot n (0..7), chip select EXP_CSn */\r
#define EXP_CS(n) (EXP_BASE + (unsigned int)(n) * EXP_SLOT_SIZE)\r
/* Word register r (0..127) of slot n, as a variable: EXP_REG(0, 1) = 5; x = EXP_REG(0, 1); */\r
#define EXP_REG(n, r) (*(volatile unsigned int *)(EXP_CS(n) + 4u * (unsigned int)(r)))\r
\r
/* Writes \`value\` to register \`reg\` of the peripheral in slot \`slot\` */\r
static inline void expansion_write(unsigned int slot, unsigned int reg, unsigned int value) {\r
  *(volatile unsigned int *)(EXP_CS(slot & 7u) + 4u * (reg & 0x7fu)) = value;\r
}\r
\r
/* Reads register \`reg\` of the peripheral in slot \`slot\` */\r
static inline unsigned int expansion_read(unsigned int slot, unsigned int reg) {\r
  return *(volatile unsigned int *)(EXP_CS(slot & 7u) + 4u * (reg & 0x7fu));\r
}\r
\r
#define LDS_SCREEN_W 32\r
#define LDS_SCREEN_H 32\r
\r
/* The 16 colours of the screen (xterm order) */\r
enum {\r
  LDS_BLACK, LDS_MAROON, LDS_GREEN, LDS_OLIVE, LDS_NAVY, LDS_PURPLE, LDS_TEAL, LDS_SILVER,\r
  LDS_GRAY, LDS_RED, LDS_LIME, LDS_YELLOW, LDS_BLUE, LDS_FUCHSIA, LDS_AQUA, LDS_WHITE\r
};\r
\r
/* read_input() bits: the buttons, and the joystick pushed that way */\r
#define BTN_LEFT 0x01u\r
#define BTN_RIGHT 0x02u\r
#define BTN_UP 0x04u\r
#define BTN_DOWN 0x08u\r
#define BTN_A 0x10u\r
#define BTN_B 0x20u\r
\r
/* Ends the program with \`code\` (shown on EXIT) */\r
__attribute__((noreturn)) void exit(int code);\r
\r
/* Shows \`value\` on the 8 hex digits */\r
static inline void out(unsigned int value) { LDS_OUT = value; }\r
\r
/* The 8 switches, bit 0 = the first */\r
static inline unsigned int switches(void) { return LDS_SWITCHES & 0xffu; }\r
\r
/* Clock cycles since reset (one instruction per cycle) */\r
static inline unsigned int cycles(void) { return LDS_CYCLES; }\r
\r
/* ---- game console: screen, input, sound, timing ---- */\r
\r
/* Paints the pixel at (x, y), 0 <= x, y < 32, with a colour 0..15; one store, one clock cycle */\r
static inline void draw_pixel(unsigned int x, unsigned int y, unsigned int color) {\r
  LDS_VIDEO = ((color & 0xfu) << 16) | ((y & 0xffu) << 8) | (x & 0xffu);\r
}\r
\r
/* Paints a w x h rectangle from (x, y) (w * h stores: keep it small) */\r
static inline void fill_rect(unsigned int x, unsigned int y, unsigned int w, unsigned int h, unsigned int color) {\r
  for (unsigned int j = 0; j < h; j++)\r
    for (unsigned int i = 0; i < w; i++) draw_pixel(x + i, y + j, color);\r
}\r
\r
/* Blanks the whole screen (black) in one store */\r
static inline void clear_screen(void) { LDS_CLEAR = 0; }\r
\r
/* The raw INPUT word: the buttons in bits 0-5, the joystick X in bits 11:8 and Y in 15:12 */\r
static inline unsigned int read_input_raw(void) { return LDS_INPUT & 0xffffu; }\r
\r
/* The buttons held (BTN_ bits), the joystick pushed past half way counting as the direction buttons */\r
static inline unsigned int read_input(void) {\r
  unsigned int raw = read_input_raw();\r
  unsigned int keys = raw & 0x3fu;\r
  unsigned int jx = (raw >> 8) & 0xfu;\r
  unsigned int jy = (raw >> 12) & 0xfu;\r
  if (jx != 0) {\r
    if (jx <= 5) keys |= BTN_LEFT;\r
    if (jx >= 11) keys |= BTN_RIGHT;\r
  }\r
  if (jy != 0) {\r
    if (jy <= 5) keys |= BTN_UP;\r
    if (jy >= 11) keys |= BTN_DOWN;\r
  }\r
  return keys;\r
}\r
\r
/* Sounds note 0..14 (0 C4, 2 E4, 4 G4, 7 C5, 14 C6) until stop_tone() or another play_tone() */\r
static inline void play_tone(unsigned int note) { LDS_TONE = 0x10u | (note & 0xfu); }\r
\r
/* Silences the buzzer */\r
static inline void stop_tone(void) { LDS_TONE = 0; }\r
\r
/* Waits until the cycle counter reaches \`t\` (counting past 2^32 too) */\r
static inline void wait_until(unsigned int t) {\r
  while ((int)(cycles() - t) < 0) {\r
  }\r
}\r
\r
/* Waits \`n\` clock cycles (n instructions) */\r
static inline void wait_cycles(unsigned int n) { wait_until(cycles() + n); }\r
\r
/*\r
 * One frame of \`period\` cycles: waits until *next, then moves *next on by a period. A frame that took longer\r
 * starts the next one from now (no catching up). Start with *next = cycles().\r
 */\r
static inline void frame_wait(unsigned int *next, unsigned int period) {\r
  if ((int)(cycles() - *next) > 0) *next = cycles();\r
  wait_until(*next);\r
  *next += period;\r
}\r
\r
/* Shows \`value\` in decimal on the 8 hex digits (each digit 0-9: binary-coded decimal) */\r
static inline void out_decimal(unsigned int value) {\r
  unsigned int bcd = 0;\r
  for (int shift = 0; shift < 32 && value; shift += 4) {\r
    bcd |= (value % 10u) << shift;\r
    value /= 10u;\r
  }\r
  LDS_OUT = bcd;\r
}\r
\r
#ifdef LDS_STDIO_UART\r
/* uart.h was included first: the standard output (putchar, puts, print, printf, ...) goes to the UART */\r
static inline int putchar(int c) {\r
  uart_putc(c);\r
  return c & 0xff;\r
}\r
#else\r
/* The standard output: the TTY */\r
static inline int putchar(int c) {\r
  LDS_TTY = (unsigned int)c & 0xffu;\r
  return c & 0xff;\r
}\r
#endif\r
\r
/* printf's formatter (lds-rt.c): writes through \`put\` */\r
int lds_vprintf(int (*put)(int), const char *fmt, __builtin_va_list ap);\r
\r
static inline int lds_putchar_(int c) { return putchar(c); }\r
\r
/*\r
 * Formatted output to putchar: %d %i %u %x %X %c %s %p %%, a field width, the flags '-' and '0' ("%5d", "%08x",\r
 * "%-10s"); no floating point. Returns the characters written.\r
 */\r
__attribute__((format(printf, 1, 2))) static inline int printf(const char *fmt, ...) {\r
  __builtin_va_list ap;\r
  __builtin_va_start(ap, fmt);\r
  int n = lds_vprintf(lds_putchar_, fmt, ap);\r
  __builtin_va_end(ap);\r
  return n;\r
}\r
\r
/* Writes \`s\` and a newline */\r
static inline int puts(const char *s) {\r
  while (*s) putchar(*s++);\r
  putchar('\\n');\r
  return 0;\r
}\r
\r
/* Writes \`s\` without a newline */\r
static inline void print(const char *s) {\r
  while (*s) putchar(*s++);\r
}\r
\r
/* Writes \`value\` in decimal */\r
static inline void print_int(int value) {\r
  char buf[11];\r
  int n = 0;\r
  unsigned int u = value < 0 ? 0u - (unsigned int)value : (unsigned int)value;\r
  if (value < 0) putchar('-');\r
  do {\r
    buf[n++] = (char)('0' + u % 10u);\r
    u /= 10u;\r
  } while (u);\r
  while (n) putchar(buf[--n]);\r
}\r
\r
/* Writes \`value\` as 8 hex digits */\r
static inline void print_hex(unsigned int value) {\r
  for (int shift = 28; shift >= 0; shift -= 4) putchar("0123456789abcdef"[(value >> shift) & 0xfu]);\r
}\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#endif\r
`,l=`// SPDX-License-Identifier: MIT\r
// <new> for the RV32I template: placement new only. There is no heap, so \`new T\` (without a place) does not link;\r
// build objects in static storage instead:\r
//   alignas(Thing) static unsigned char room[sizeof(Thing)];\r
//   Thing *t = new (room) Thing(1, 2);\r
#ifndef LDS_NEW\r
#define LDS_NEW\r
\r
#include <stddef.h>\r
\r
inline void *operator new(size_t, void *place) noexcept { return place; }\r
inline void *operator new[](size_t, void *place) noexcept { return place; }\r
inline void operator delete(void *, void *) noexcept {}\r
inline void operator delete[](void *, void *) noexcept {}\r
\r
namespace std {\r
/** Tells the compiler that \`p\` points to a new object built in the same storage (needed only after placement new\r
 * over an object with const or reference members) */\r
template <typename T>\r
constexpr T *launder(T *p) noexcept {\r
  return __builtin_launder(p);\r
}\r
}  // namespace std\r
\r
#endif\r
`,u=`/* SPDX-License-Identifier: MIT
 * string.h for the RV32I template: the memory and string functions lds-rt.c provides (there is no C library). */
#ifndef LDS_STRING_H
#define LDS_STRING_H

#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

void *memcpy(void *dst, const void *src, size_t n);
void *memmove(void *dst, const void *src, size_t n);
void *memset(void *dst, int c, size_t n);
int memcmp(const void *a, const void *b, size_t n);
size_t strlen(const char *s);

#ifdef __cplusplus
}
#endif

#endif
`,d=`/* SPDX-License-Identifier: MIT\r
 * tilesprite.h: the tile and sprite graphics processor on the expansion bus (the "RV32I + Tile & Sprite" preset): a\r
 * 256 x 240 picture of a scrolling 32 x 32 tile map and up to 64 sprites, composed by the chip. The program writes\r
 * only colours, tile pictures, map entries and sprite positions. Full register map: docs/tile-sprite-registers.md.\r
 *\r
 * The chip is in slot TS_SLOT (2 unless you define it before including this file); the slot reaches the chip's word\r
 * addresses 0x00-0x7F, its registers, at EXP_CS(TS_SLOT) + 4 * address. The video memory is reached through VADDR\r
 * and VDATA: write the address to VADDR, then each write to VDATA stores a word there and moves VADDR on by 1 (or by\r
 * 32 with TS_CTRL_INC32: down a column of the map); a read of VDATA gives the word at VADDR.\r
 *\r
 *   video memory      0x0080 palettes: 8 x 16 colours, 12-bit 0x0RGB (0-3 background, 4-7 sprites; colour 0 of\r
 *                            each is transparent, palette 0 colour 0 is the backdrop)\r
 *                     0x0100 sprites: 64 x 4 words (X, Y, TILE, ATTR)\r
 *                     0x0400 the tile map: 32 x 32 entries (TS_ENTRY), row by row\r
 *                     0x1000 patterns: 256 tiles of 8 x 8 pixels, 16 words a tile, one hex digit a pixel\r
 *\r
 * The chip latches what it shows at each vertical blank, so a program may write at any time: wait for the next\r
 * frame (ts_wait_frame), then move things.\r
 */\r
#ifndef LDS_TILESPRITE_H\r
#define LDS_TILESPRITE_H\r
\r
#include "lds.h"\r
\r
#ifdef __cplusplus\r
extern "C" {\r
#endif\r
\r
#ifndef TS_SLOT\r
#define TS_SLOT 2\r
#endif\r
\r
/* Chip register a (0x00 .. 0x7F), as a variable */\r
#define TS_REG(a) EXP_REG(TS_SLOT, a)\r
#define TS_CTRL TS_REG(0x0)\r
#define TS_STATUS TS_REG(0x1)\r
#define TS_SCROLL_X TS_REG(0x2)\r
#define TS_SCROLL_Y TS_REG(0x3)\r
#define TS_VADDR TS_REG(0x4)\r
#define TS_VDATA TS_REG(0x5)\r
#define TS_LINE TS_REG(0x6)\r
#define TS_FRAME TS_REG(0x7)\r
#define TS_ID TS_REG(0xF)\r
\r
/* Video memory addresses */\r
#define TS_PALETTE_ADDR(p, c) (0x0080u + 16u * (unsigned int)(p) + (unsigned int)(c))\r
#define TS_SPRITE_ADDR(n) (0x0100u + 4u * (unsigned int)(n))\r
#define TS_MAP_ADDR(col, row) (0x0400u + 32u * (unsigned int)(row) + (unsigned int)(col))\r
#define TS_PATTERN_ADDR(t) (0x1000u + 16u * (unsigned int)(t))\r
\r
#define TS_CTRL_BG 1u\r
#define TS_CTRL_SPRITES 2u\r
#define TS_CTRL_VBLANK_PIN 4u\r
#define TS_CTRL_INC32 8u\r
#define TS_STATUS_VBLANK 1u\r
#define TS_STATUS_OVERFLOW 2u\r
#define TS_STATUS_HIT 4u\r
#define TS_STATUS_COLLIDE 8u\r
\r
/* Sprite ATTR bits: the sprite palette (0-3) in bits 1:0 */\r
#define TS_ATTR_FLIP_H 0x04u\r
#define TS_ATTR_FLIP_V 0x08u\r
#define TS_ATTR_BEHIND 0x10u\r
#define TS_ATTR_TALL 0x20u\r
#define TS_ATTR_SHOW 0x80u\r
\r
/* A tile map entry: tile t with background palette p (0-3); OR TS_MAP_FLIP_H / TS_MAP_FLIP_V */\r
#define TS_ENTRY(t, p) (((unsigned int)(t) & 0xffu) | (((unsigned int)(p) & 3u) << 8))\r
#define TS_MAP_FLIP_H 0x400u\r
#define TS_MAP_FLIP_V 0x800u\r
\r
/* A 12-bit colour from 4-bit red, green, blue */\r
#define TS_RGB(r, g, b) ((((unsigned int)(r) & 15u) << 8) | (((unsigned int)(g) & 15u) << 4) | ((unsigned int)(b) & 15u))\r
\r
/* Stores value at video memory address addr */\r
static inline void ts_poke(unsigned int addr, unsigned int value) {\r
  TS_VADDR = addr;\r
  TS_VDATA = value;\r
}\r
\r
/* The word at video memory address addr */\r
static inline unsigned int ts_peek(unsigned int addr) {\r
  TS_VADDR = addr;\r
  return TS_VDATA & 0xffffu;\r
}\r
\r
/* Stores n words from addr on (one store a word after the address) */\r
static inline void ts_write(unsigned int addr, const unsigned short *words, unsigned int n) {\r
  TS_VADDR = addr;\r
  for (unsigned int i = 0; i < n; i++) TS_VDATA = words[i];\r
}\r
\r
/* Stores value into n words from addr on */\r
static inline void ts_fill(unsigned int addr, unsigned int value, unsigned int n) {\r
  TS_VADDR = addr;\r
  for (unsigned int i = 0; i < n; i++) TS_VDATA = value;\r
}\r
\r
/* Colour c (0-15) of palette p (0-7) */\r
static inline void ts_color(unsigned int p, unsigned int c, unsigned int rgb) { ts_poke(TS_PALETTE_ADDR(p, c), rgb); }\r
\r
/* All 16 colours of palette p */\r
static inline void ts_palette(unsigned int p, const unsigned short rgb[16]) { ts_write(TS_PALETTE_ADDR(p, 0), rgb, 16); }\r
\r
/* The picture of tile t: 16 words, two a row, one hex digit a pixel (the left pixel in bits 15:12) */\r
static inline void ts_tile(unsigned int t, const unsigned short rows[16]) { ts_write(TS_PATTERN_ADDR(t), rows, 16); }\r
\r
/* The map entry at column col, row row (0-31 each) */\r
static inline void ts_map(unsigned int col, unsigned int row, unsigned int entry) { ts_poke(TS_MAP_ADDR(col, row), entry); }\r
\r
/* Sprite n (0-63): position (signed: it may hang off the screen), tile, ATTR (TS_ATTR_SHOW to show it) */\r
static inline void ts_sprite(unsigned int n, int x, int y, unsigned int tile, unsigned int attr) {\r
  TS_VADDR = TS_SPRITE_ADDR(n);\r
  TS_VDATA = (unsigned int)x & 0xffffu;\r
  TS_VDATA = (unsigned int)y & 0xffffu;\r
  TS_VDATA = tile;\r
  TS_VDATA = attr;\r
}\r
\r
/* Moves sprite n to (x, y) */\r
static inline void ts_sprite_move(unsigned int n, int x, int y) {\r
  TS_VADDR = TS_SPRITE_ADDR(n);\r
  TS_VDATA = (unsigned int)x & 0xffffu;\r
  TS_VDATA = (unsigned int)y & 0xffffu;\r
}\r
\r
/* The top left of the screen in the 256 x 256 map plane (it wraps) */\r
static inline void ts_scroll(unsigned int x, unsigned int y) {\r
  TS_SCROLL_X = x & 0xffu;\r
  TS_SCROLL_Y = y & 0xffu;\r
}\r
\r
/* The frame counter: one more at every vertical blank (16 bits) */\r
static inline unsigned int ts_frame(void) { return TS_FRAME & 0xffffu; }\r
\r
/* Waits for the next frame (FRAME to change) and returns its number */\r
static inline unsigned int ts_wait_frame(void) {\r
  unsigned int f = ts_frame();\r
  unsigned int g;\r
  while ((g = ts_frame()) == f) {\r
  }\r
  return g;\r
}\r
\r
/* Waits until the beam is in the vertical blank (24 of the 264 lines: at a line a clock that is only 24 clocks, so a\r
   program that steps once a frame waits with ts_wait_frame instead) */\r
static inline void ts_wait_vblank(void) {\r
  while (!(TS_STATUS & TS_STATUS_VBLANK)) {\r
  }\r
}\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#endif\r
`,f=`/* SPDX-License-Identifier: MIT\r
 * uart.h: the UART on the expansion bus (the "RV32I + UART Terminal" preset), and the standard input and output on\r
 * it. A Terminal part on the UART's TX / RX shows what the program writes and sends what you type.\r
 *\r
 * Registers, in slot UART_SLOT (0 unless you define it before including this file) at EXP_CS(UART_SLOT):\r
 *   +0 DATA    write: bits 7:0 go into the TX FIFO (sent 8N1, LSB first)\r
 *              read:  the oldest received byte; the load also takes it out of the RX FIFO\r
 *   +4 STATUS  read: bit 0 RXAV (a byte waits), bit 1 TXRDY (the TX FIFO has room), bit 2 TXBUSY (still sending),\r
 *              bit 3 OVR (a byte was lost: the RX FIFO was full), bit 4 FERR (a stop bit read 0); a load of DATA\r
 *              clears OVR and FERR\r
 *\r
 * Include uart.h before lds.h (or only uart.h: it includes lds.h). Then putchar, puts, print, print_int, print_hex\r
 * and printf write to the UART instead of the TTY, and getchar reads from it. Included after lds.h, the standard\r
 * output stays on the TTY and only the uart_ functions reach the UART.\r
 *\r
 * '\\n' goes out as a single LF: the preset's Terminal starts a new line on it (its line ending setting "LF").\r
 * The Terminal's Enter key sends CR; getchar and uart_gets turn it into '\\n'.\r
 */\r
#ifndef LDS_UART_H\r
#define LDS_UART_H\r
\r
#ifndef LDS_H\r
#define LDS_STDIO_UART 1\r
#endif\r
\r
#ifndef UART_SLOT\r
#define UART_SLOT 0\r
#endif\r
\r
#define UART_BASE (0xF0001000u + 0x200u * (unsigned int)(UART_SLOT))\r
#define UART_DATA (*(volatile unsigned int *)(UART_BASE + 0x0u))\r
#define UART_STATUS (*(volatile unsigned int *)(UART_BASE + 0x4u))\r
\r
#define UART_RXAV 0x01u\r
#define UART_TXRDY 0x02u\r
#define UART_TXBUSY 0x04u\r
#define UART_OVR 0x08u\r
#define UART_FERR 0x10u\r
\r
#ifdef __cplusplus\r
extern "C" {\r
#endif\r
\r
/* Sends byte c (waits while the TX FIFO is full) */\r
static inline void uart_putc(int c) {\r
  while (!(UART_STATUS & UART_TXRDY)) {\r
  }\r
  UART_DATA = (unsigned int)c & 0xffu;\r
}\r
\r
/* The next received byte (waits until one arrives) */\r
static inline int uart_getc(void) {\r
  while (!(UART_STATUS & UART_RXAV)) {\r
  }\r
  return (int)(UART_DATA & 0xffu);\r
}\r
\r
/* The next received byte, or -1 at once when none waits */\r
static inline int uart_poll(void) {\r
  return (UART_STATUS & UART_RXAV) ? (int)(UART_DATA & 0xffu) : -1;\r
}\r
\r
/* Waits until every byte written has left the UART (the TX FIFO and the shifter are empty) */\r
static inline void uart_flush(void) {\r
  while (UART_STATUS & UART_TXBUSY) {\r
  }\r
}\r
\r
/* Sends the characters of s (no newline added) */\r
static inline void uart_puts(const char *s) {\r
  while (*s) uart_putc(*s++);\r
}\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#include "lds.h"\r
\r
#ifdef __cplusplus\r
extern "C" {\r
#endif\r
\r
#ifdef LDS_STDIO_UART\r
/* The next character from the UART (waits); CR (the Terminal's Enter) comes back as '\\n'. No echo. */\r
static inline int getchar(void) {\r
  int c = uart_getc();\r
  return c == '\\r' ? '\\n' : c;\r
}\r
#endif\r
\r
/*\r
 * Reads a line from the UART into buf (at most size - 1 characters and a terminating 0), echoing what is typed;\r
 * Backspace (BS or DEL) removes the last character. Ends at Enter (CR or LF, not stored). Returns the length.\r
 */\r
static inline int uart_gets(char *buf, int size) {\r
  int n = 0;\r
  for (;;) {\r
    int c = uart_getc();\r
    if (c == '\\r' || c == '\\n') {\r
      uart_putc('\\n');\r
      break;\r
    }\r
    if (c == '\\b' || c == 0x7f) {\r
      if (n > 0) {\r
        n--;\r
        uart_putc('\\b');\r
        uart_putc(' ');\r
        uart_putc('\\b');\r
      }\r
      continue;\r
    }\r
    if (c < ' ' || n >= size - 1) continue;\r
    buf[n++] = (char)c;\r
    uart_putc(c);\r
  }\r
  buf[n] = 0;\r
  return n;\r
}\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#endif\r
`,p=`// SPDX-License-Identifier: MIT\r
// <utility> for the RV32I template: std::move, std::forward and std::swap, the parts templates use most.\r
#ifndef LDS_UTILITY\r
#define LDS_UTILITY\r
\r
#include <stddef.h>\r
\r
namespace std {\r
template <typename T>\r
struct remove_reference {\r
  using type = T;\r
};\r
template <typename T>\r
struct remove_reference<T &> {\r
  using type = T;\r
};\r
template <typename T>\r
struct remove_reference<T &&> {\r
  using type = T;\r
};\r
template <typename T>\r
using remove_reference_t = typename remove_reference<T>::type;\r
\r
template <typename T>\r
constexpr remove_reference_t<T> &&move(T &&value) noexcept {\r
  return static_cast<remove_reference_t<T> &&>(value);\r
}\r
\r
template <typename T>\r
constexpr T &&forward(remove_reference_t<T> &value) noexcept {\r
  return static_cast<T &&>(value);\r
}\r
template <typename T>\r
constexpr T &&forward(remove_reference_t<T> &&value) noexcept {\r
  return static_cast<T &&>(value);\r
}\r
\r
template <typename T>\r
constexpr void swap(T &a, T &b) noexcept {\r
  T t = move(a);\r
  a = move(b);\r
  b = move(t);\r
}\r
template <typename T, size_t N>\r
constexpr void swap(T (&a)[N], T (&b)[N]) noexcept {\r
  for (size_t i = 0; i < N; i++) swap(a[i], b[i]);\r
}\r
}  // namespace std\r
\r
#endif\r
`,m=`/* SPDX-License-Identifier: MIT\r
 * vga_text.h: the VGA text controller on the expansion bus (the "RV32I + VGA Text" preset): a 20 x 15 screen of\r
 * character cells shown on a VGA monitor.\r
 *\r
 * The chip takes four slots from VGA_SLOT (4 unless you define it before including this file):\r
 *   slots 4, 5, 6 (0xF000_1800 ...): the cells, cell i at VGA_BASE + 4 * i (cells are numbered row by row)\r
 *   slot 7        (0xF000_1E00):     the registers\r
 *     +0 CURSOR  the cell the cursor is on\r
 *     +4 STYLE   bit 0 cursor shown, bit 1 blinking, bit 2 a block (else an underline)\r
 *     +8 START   the cell shown at the top left (hardware scrolling: the cells wrap around)\r
 *     +C FILL    writes the word into every cell at once (clears the screen in one clock)\r
 * A cell word: bits 7:0 the character (the 8 x 8 font, ASCII and more), bits 11:8 the foreground colour, bits 15:12\r
 * the background colour (16 colours, VGA_BLACK ... VGA_WHITE). The chip is write only: a load reads 0.\r
 *\r
 * The helpers keep the cell at the top left (for vga_scroll) in a variable of their own; x and y are screen\r
 * positions (0 <= x < VGA_COLS, 0 <= y < VGA_ROWS) whatever the scroll.\r
 */\r
#ifndef LDS_VGA_TEXT_H\r
#define LDS_VGA_TEXT_H\r
\r
#include "lds.h"\r
\r
#ifdef __cplusplus\r
extern "C" {\r
#endif\r
\r
#ifndef VGA_SLOT\r
#define VGA_SLOT 4\r
#endif\r
#define VGA_COLS 20u\r
#define VGA_ROWS 15u\r
#define VGA_CELLS (VGA_COLS * VGA_ROWS)\r
\r
#define VGA_BASE EXP_CS(VGA_SLOT)\r
/* Cell i (0 .. VGA_CELLS - 1), as a variable */\r
#define VGA_CELL(i) (*(volatile unsigned int *)(VGA_BASE + 4u * (unsigned int)(i)))\r
#define VGA_REG(r) EXP_REG((VGA_SLOT) + 3, r)\r
#define VGA_CURSOR VGA_REG(0)\r
#define VGA_STYLE VGA_REG(1)\r
#define VGA_START VGA_REG(2)\r
#define VGA_FILL VGA_REG(3)\r
\r
#define VGA_CURSOR_SHOWN 1u\r
#define VGA_CURSOR_BLINK 2u\r
#define VGA_CURSOR_BLOCK 4u\r
\r
/* The 16 VGA colours */\r
enum {\r
  VGA_BLACK, VGA_BLUE, VGA_GREEN, VGA_CYAN, VGA_RED, VGA_MAGENTA, VGA_BROWN, VGA_LIGHT_GRAY,\r
  VGA_DARK_GRAY, VGA_LIGHT_BLUE, VGA_LIGHT_GREEN, VGA_LIGHT_CYAN, VGA_LIGHT_RED, VGA_LIGHT_MAGENTA, VGA_YELLOW, VGA_WHITE\r
};\r
\r
/* A cell word: character ch in colour fg on colour bg */\r
#define VGA_CELL_WORD(ch, fg, bg) (((unsigned int)(ch) & 0xffu) | (((unsigned int)(fg) & 0xfu) << 8) | (((unsigned int)(bg) & 0xfu) << 12))\r
\r
/* The cell shown at the top left (moved by vga_scroll, set back by vga_clear) */\r
static inline unsigned int *vga_top_(void) {\r
  static unsigned int top;\r
  return &top;\r
}\r
\r
/* The cell number of screen position (x, y) */\r
static inline unsigned int vga_index(unsigned int x, unsigned int y) {\r
  unsigned int i = *vga_top_() + y * VGA_COLS + x;\r
  return i >= VGA_CELLS ? i - VGA_CELLS : i;\r
}\r
\r
/* Writes character ch at (x, y) in colour fg on bg: one store */\r
static inline void vga_put(unsigned int x, unsigned int y, int ch, unsigned int fg, unsigned int bg) {\r
  VGA_CELL(vga_index(x, y)) = VGA_CELL_WORD(ch, fg, bg);\r
}\r
\r
/* Writes s from (x, y) to the right (it goes on to the next row at the right edge); returns the x after it */\r
static inline unsigned int vga_print(unsigned int x, unsigned int y, const char *s, unsigned int fg, unsigned int bg) {\r
  unsigned int i = vga_index(x, y);\r
  for (; *s; s++, x++) {\r
    VGA_CELL(i) = VGA_CELL_WORD(*s, fg, bg);\r
    if (++i == VGA_CELLS) i = 0;\r
  }\r
  return x;\r
}\r
\r
/* Writes value in decimal from (x, y), right-aligned in \`width\` cells (spaces before it); returns the x after it */\r
static inline unsigned int vga_print_uint(unsigned int x, unsigned int y, unsigned int value, unsigned int width, unsigned int fg, unsigned int bg) {\r
  /* digits by subtraction: RV32I has no divide instruction, and a division costs a few hundred cycles */\r
  static const unsigned int pow10[10] = {1000000000u, 100000000u, 10000000u, 1000000u, 100000u, 10000u, 1000u, 100u, 10u, 1u};\r
  char buf[10];\r
  unsigned int n = 0;\r
  for (int i = 0; i < 10; i++) {\r
    char d = '0';\r
    while (value >= pow10[i]) {\r
      value -= pow10[i];\r
      d++;\r
    }\r
    if (d != '0' || n || i == 9) buf[n++] = d;\r
  }\r
  for (; width > n; width--) vga_put(x++, y, ' ', fg, bg);\r
  for (unsigned int k = 0; k < n; k++) vga_put(x++, y, buf[k], fg, bg);\r
  return x;\r
}\r
\r
/* Fills the whole screen with spaces in colour fg on bg (one store) and scrolls back to the top */\r
static inline void vga_clear(unsigned int fg, unsigned int bg) {\r
  VGA_FILL = VGA_CELL_WORD(' ', fg, bg);\r
  *vga_top_() = 0;\r
  VGA_START = 0;\r
}\r
\r
/* Fills row y with spaces in colour fg on bg */\r
static inline void vga_clear_row(unsigned int y, unsigned int fg, unsigned int bg) {\r
  unsigned int i = vga_index(0, y);\r
  for (unsigned int x = 0; x < VGA_COLS; x++) {\r
    VGA_CELL(i) = VGA_CELL_WORD(' ', fg, bg);\r
    if (++i == VGA_CELLS) i = 0;\r
  }\r
}\r
\r
/* Scrolls the screen up one row in hardware (START moves on a row) and clears the new bottom row */\r
static inline void vga_scroll(unsigned int fg, unsigned int bg) {\r
  unsigned int top = *vga_top_() + VGA_COLS;\r
  if (top >= VGA_CELLS) top -= VGA_CELLS;\r
  *vga_top_() = top;\r
  VGA_START = top;\r
  vga_clear_row(VGA_ROWS - 1u, fg, bg);\r
}\r
\r
/* Puts the cursor on (x, y) */\r
static inline void vga_cursor(unsigned int x, unsigned int y) { VGA_CURSOR = vga_index(x, y); }\r
\r
/* The cursor's look: VGA_CURSOR_SHOWN, VGA_CURSOR_BLINK, VGA_CURSOR_BLOCK ORed (0 hides it) */\r
static inline void vga_cursor_style(unsigned int style) { VGA_STYLE = style & 7u; }\r
\r
#ifdef __cplusplus\r
}\r
#endif\r
\r
#endif\r
`;function h(e){return typeof e!=`string`||e.length===0||e.length>260||e.includes(`\0`)||e.includes(`:`)||e.startsWith(`/`)||e.startsWith(`\\`)?!1:e.split(/[\\/]/).every(e=>e!==``&&e!==`.`&&e!==`..`)}let g=`toolchain/rv32i`,_=/^(.+?):(\d+):(?:(\d+):)? (fatal error|error|warning|note|remark): (.*)$/,v=/^(?:clang(?:\+\+)?|clang-\d+)(?:\.exe)?: (fatal error|error|warning|note): (.*)$/i,y=/^(?:ld\.lld|lld|ld)(?:\.exe)?: (error|warning): (.*)$/i,b=/^(?:In file included from|\s+from) (.+?):(\d+):?$/,x=/^>>> (?:referenced by|defined at) (.+?)(?::(\d+))?(?: \((.*)\))?$/,S=/^\d+ (?:errors?|warnings?)(?: and \d+ (?:errors?|warnings?))? generated\.$/,C=e=>String(e).replace(/\\/g,`/`);function w(e,t,n){if(!t)return null;let r=C(t).replace(/\/+$/,``)+`/`,i=n?e.toLowerCase():e,a=n?r.toLowerCase():r;return i.startsWith(a)?e.slice(r.length):null}function ee({srcDir:e,tmpDir:t,toolchainDir:n,isWin:r=!1}={}){return i=>{let a=C(i).trim(),o=w(a,e,r);if(o!==null)return{file:o,system:!1};let s=w(a,n,r);if(s!==null)return{file:`${g}/${s}`,system:!0};let c=w(a,t,r);if(c!==null)return{file:c,system:!1};for(;a.startsWith(`./`);)a=a.slice(2);return{file:a,system:!1}}}function T(e,{srcDir:t,tmpDir:n,toolchainDir:r,isWin:i=!1}={}){let a=String(e),o=(e,t)=>{if(e)for(let n of/* @__PURE__ */ new Set([e,C(e)])){let e=n.replace(/[\\/]+$/,``).replace(/[.*+?^${}()|[\]\\]/g,`\\$&`);a=a.replace(RegExp(`${e}[\\\\/]`,i?`gi`:`g`),t)}};return o(r,`${g}/`),o(t,``),o(n,``),a}function E(e,t={}){let n=ee(t),r=e=>T(e,t),i=String(e||``).replace(/\r\n?/g,`
`).split(`
`),a=[],o=[],s=null;for(let e of i){if(e.trim()===``||S.test(e.trim()))continue;let t=b.exec(e);if(t){o.push({file:n(t[1]).file,line:Number(t[2])});continue}if(s&&e.startsWith(`>>>`)){let t=x.exec(e.trim());if(t&&!/\.o$/i.test(t[1])){let e=n(t[1]),r=t[2]?Number(t[2]):null;s.file===null?(s.file=e.file,s.line=r,e.system&&(s.system=!0)):(s.related||=[]).push({file:e.file,line:r})}continue}s=null;let i=y.exec(e);if(i){s={file:null,line:null,col:null,severity:i[1].toLowerCase(),message:r(i[2]),tool:`ld.lld`},a.push(s),o=[];continue}let c=v.exec(e);if(c){let e=c[1].toLowerCase(),t=e===`fatal error`?`error`:e;a.push({file:null,line:null,col:null,severity:t,message:r(c[2]),tool:`clang`}),o=[];continue}let l=_.exec(e);if(l){let e=n(l[1]),t=l[4],i=t===`fatal error`?`error`:t===`remark`?`note`:t,s={file:e.file,line:Number(l[2]),col:l[3]?Number(l[3]):null,severity:i,message:r(l[5]),tool:`clang`};e.system&&(s.system=!0),o.length&&(s.includedFrom=o),o=[],a.push(s)}}return a.some(e=>e.tool===`ld.lld`&&e.severity===`error`)?a.filter(e=>!(e.tool===`clang`&&e.file===null&&/^linker command failed/.test(e.message))):a}function D(e,t){return n=>new Promise((r,i)=>{e({...n,instantiateWasm(e,n){return WebAssembly.instantiate(t,e).then(e=>n(e,t),i),{}}}).then(r,i)})}let O=[`-O0`,`-O1`,`-O2`,`-Os`],k=/\.(c|cc|cpp|cxx|s)$/i,A=/\.(h|hh|hpp|hxx|inc)$/i,j=/\.(cc|cpp|cxx)$/i,M=/\.S$/,N={files:64,fileBytes:1048576,inputBytes:4194304,elfBytes:16777216,logBytes:1048576},P=`/lds`,F=`${P}/src`,I=`${P}/tmp`,L=`${P}/toolchain/rv32i`,R=`/resource`,z={srcDir:F,tmpDir:I,toolchainDir:L,isWin:!1},B=(e,t,n)=>({ok:!1,error:{kind:e,message:t},log:``,diagnostics:[],...n}),V=e=>typeof e==`string`?new TextEncoder().encode(e).length:e.length;function H(e){return e.filter(e=>e.startsWith(`-Wl,`)).flatMap(e=>e.slice(4).split(`,`))}function U(e){return e.filter(e=>!e.startsWith(`-Wl,`)&&!e.startsWith(`-fuse-ld=`))}async function W(e,t,n,r,i,a,o){let s=``,c=e=>{if(o.left<=0)return;let t=`${e}\n`;o.left-=t.length,s+=t},l=await e({noInitialRun:!0,thisProgram:t,print:c,printErr:c}),u=(e,t)=>{let n=e.split(`/`).slice(0,-1).join(`/`);n&&l.FS.mkdirTree(n),l.FS.writeFile(e,t)};for(let[e,t]of Object.entries(r))u(e,t);for(let e of i)l.FS.mkdirTree(e.split(`/`).slice(0,-1).join(`/`));l.FS.mkdirTree(a),l.FS.chdir(a);let d;try{d=l.callMain(n)}catch(e){let n=e?.status;typeof n==`number`?d=n:(d=134,c(`${t}: error: the compiler stopped: ${e instanceof Error?e.message:String(e)}`))}let f={};for(let e of i)try{f[e]=l.FS.readFile(e)}catch{}return{exitCode:d,output:s,files:f}}async function G(e,t,n,r={}){let i=Date.now(),a=n.optimization;if(a!==void 0&&!O.includes(a))return B(`bad-request`,`Unknown optimization level`);let o=n.files&&typeof n.files==`object`&&!Array.isArray(n.files)?Object.entries(n.files):[];if(o.length===0)return B(`bad-request`,`No source files`);if(o.length>N.files)return B(`bad-request`,`Too many files`);let s=0,c=/* @__PURE__ */ new Set;for(let[e,t]of o){if(!h(e))return B(`bad-request`,`Unsafe file name: ${e}`);if(!k.test(e)&&!A.test(e))return B(`bad-request`,`Not a C / C++ source or header: ${e}`);let n=e.replace(/\\/g,`/`).toLowerCase();if(c.has(n))return B(`bad-request`,`Duplicate file name: ${e}`);if(c.add(n),typeof t!=`string`&&!(t instanceof Uint8Array))return B(`bad-request`,`Bad file data: ${e}`);let r=V(t);if(r>N.fileBytes)return B(`bad-request`,`File too large: ${e}`);s+=r}if(s>N.inputBytes)return B(`bad-request`,`Source files too large`);let l=o.map(([e])=>e.replace(/\\/g,`/`)).filter(e=>k.test(e));if(l.length===0)return B(`bad-request`,`No file to compile (only headers)`);let{build:u}=t,d={};for(let[e,t]of o)d[`${F}/${e.replace(/\\/g,`/`)}`]=t;for(let[e,n]of Object.entries(t.files))d[`${L}/${e}`]=n;let f={...d};for(let[t,n]of Object.entries(e.resource))f[`${R}/include/${t}`]=n;let p=[...u.runtime.map(e=>({path:`${L}/${e}`,label:`${L}/${e}`})),...l.map(e=>({path:e,label:e}))],m=l.some(e=>j.test(e)),g=[...U(u.common),...m?u.cxx:[],a||u.optimization,`-fno-color-diagnostics`,`-fmessage-length=0`,`-resource-dir`,R,`-I${L}`],_={left:N.logBytes},v=``,y=!1,b={},x=p.length+1;for(let[t,n]of p.entries()){r.onStep?.({tool:`clang`,file:n.label,index:t,total:x});let i=n.path.split(`/`).pop(),a=`${I}/${t}-${i.replace(/\.[^.]+$/,``)}.o`,o=n.path,s={},c=[];if(M.test(i)){let r=`${I}/${t}-${i}.s`,a=await W(e.clang,`clang`,[...g,`-E`,`-x`,`assembler-with-cpp`,n.path,`-o`,r],f,[r],F,_);if(v+=a.output,a.exitCode!==0||!a.files[r]){y=!0;continue}o=r,s={[r]:a.files[r]},c=[`-x`,`assembler`]}/\.s$/i.test(i)&&(c=[`-Qunused-arguments`,...c]);let l=await W(e.clang,`clang`,[...g,`-c`,...c,o,`-o`,a],{...f,...s},[a],F,_);v+=l.output,l.exitCode!==0||!l.files[a]?y=!0:b[a]=l.files[a]}if(_.left<=0)return B(`output-limit`,`Too much compiler output`,{log:T(v,z).trim(),durationMs:Date.now()-i});let S;if(!y){r.onStep?.({tool:`ld.lld`,file:`program.elf`,index:p.length,total:x});let t=`${P}/out/program.elf`,n=[`-Bstatic`,`-m`,`elf32lriscv`,`-X`,`-T`,`${L}/${u.linkerScript}`,...H(u.common),...Object.keys(b),`-o`,t],a=await W(e.lld,`ld.lld`,n,{...d,...b},[t],F,_);if(v+=a.output,_.left<=0)return B(`output-limit`,`Too much compiler output`,{log:T(v,z).trim(),durationMs:Date.now()-i});a.exitCode===0&&a.files[t]&&(S=a.files[t])}let C=v.replace(/\r\n/g,`
`).trim(),w={log:T(C,z),diagnostics:E(C,z),durationMs:Date.now()-i};return S?S.length>N.elfBytes?B(`output-limit`,`The ELF file is too large`,w):{ok:!0,elf:S,...w}:{ok:!1,...w}}var K={comment:`How a C / C++ program for the RV32I template is built: clang <common> <cxx if any C++ source> <optimization> -I<this folder> -T <linkerScript> <runtime...> <sources...> -o <out.elf>. Read by the desktop app (electron/rv32iCompiler.cjs), by the web edition's WebAssembly clang (src/tools/rv32iClang/core.ts) and by tests/rv32i-c.`,common:[`--target=riscv32-unknown-elf`,`-march=rv32i`,`-mabi=ilp32`,`-ffreestanding`,`-nostdlib`,`-ffunction-sections`,`-fdata-sections`,`-fuse-ld=lld`,`-Wl,--gc-sections`,`-Wall`],cxx:[`-fno-exceptions`,`-fno-rtti`,`-fno-threadsafe-statics`],optimization:`-O2`,linkerScript:`lds-rv32i.ld`,runtime:[`crt0.S`,`lds-rt.c`],headers:[`lds.h`,`string.h`,`g3d.h`,`uart.h`,`vga_text.h`,`tilesprite.h`,`new`,`initializer_list`,`utility`]};let q=/* #__PURE__ */ Object.assign({"../../../toolchain/rv32i/LICENSE":e,"../../../toolchain/rv32i/README.md":t,"../../../toolchain/rv32i/build.json":n,"../../../toolchain/rv32i/crt0.S":r,"../../../toolchain/rv32i/g3d.h":i,"../../../toolchain/rv32i/initializer_list":a,"../../../toolchain/rv32i/lds-rt.c":o,"../../../toolchain/rv32i/lds-rv32i.ld":s,"../../../toolchain/rv32i/lds.h":c,"../../../toolchain/rv32i/new":l,"../../../toolchain/rv32i/string.h":u,"../../../toolchain/rv32i/tilesprite.h":d,"../../../toolchain/rv32i/uart.h":f,"../../../toolchain/rv32i/utility":p,"../../../toolchain/rv32i/vga_text.h":m});function J(){let e=K,t=Object.fromEntries(Object.entries(q).map(([e,t])=>[e.split(`/`).pop(),t])),n={};for(let r of[...e.runtime,...e.headers??[],e.linkerScript]){if(typeof t[r]!=`string`)throw Error(`toolchain/rv32i/${r} is missing from the bundle`);n[r]=t[r]}return{build:e,files:n}}let Y=self,X=e=>Y.postMessage(e);var Z=class extends Error{kind;constructor(e,t){super(t),this.kind=e}};let te=e=>[...new Uint8Array(e)].map(e=>e.toString(16).padStart(2,`0`)).join(``);async function ne(e){let t=Object.keys(e.pins),n=t.reduce((t,n)=>t+e.pins[n].bytes,0),r={},i=()=>X({type:`download`,id:e.id,loaded:Object.values(r).reduce((e,t)=>e+t,0),total:n}),a=null;try{a=e.cacheName&&typeof caches<`u`?await caches.open(e.cacheName):null}catch{a=null}return Object.fromEntries(await Promise.all(t.map(async t=>{let n=e.pins[t],o=new URL(t,e.baseUrl).href,s=async e=>e.length===n.bytes&&te(await crypto.subtle.digest(`SHA-256`,e))===n.sha256,c=a?await a.match(o):void 0;if(c){let e=new Uint8Array(await c.arrayBuffer());if(await s(e))return r[t]=n.bytes,i(),[t,e];await a?.delete(o)}let l;try{l=await fetch(o)}catch(e){throw new Z(`download`,`${t}: ${e instanceof Error?e.message:String(e)}`)}if(!l.ok||!l.body)throw new Z(`download`,`${t}: HTTP ${l.status}`);let u=l.body.getReader(),d=[],f=0;for(;;){let{done:e,value:a}=await u.read();if(e)break;d.push(a),f+=a.length,r[t]=Math.min(f,n.bytes),i()}let p=new Uint8Array(f),m=0;for(let e of d)p.set(e,m),m+=e.length;if(!await s(p))throw new Z(`integrity`,`${t}: the file does not match its pinned SHA-256`);try{await a?.put(o,new Response(p,{headers:{"Content-Type":l.headers.get(`Content-Type`)??`application/octet-stream`}}))}catch{}return[t,p]})))}async function Q(e){let t=URL.createObjectURL(new Blob([e],{type:`text/javascript`}));try{return(await import(
/* @vite-ignore */
t)).default}finally{URL.revokeObjectURL(t)}}let $=null;async function re(e){let t=await ne(e),[n,r,i,a]=await Promise.all([Q(t[`clang.mjs`]),Q(t[`lld.mjs`]),WebAssembly.compile(t[`clang.wasm`]),WebAssembly.compile(t[`lld.wasm`])]);return{clang:D(n,i),lld:D(r,a),resource:JSON.parse(new TextDecoder().decode(t[`resource.json`]))}}Y.onmessage=async e=>{let t=e.data;if(t?.type===`compile`)try{$??=re(t);let e;try{e=await $}catch(e){throw $=null,e}let n=await G(e,J(),{files:t.files,optimization:t.optimization},{onStep:e=>X({type:`step`,id:t.id,...e})});X({type:`done`,id:t.id,result:n})}catch(e){let n=e instanceof Z?e.kind:`internal`;X({type:`failed`,id:t.id,kind:n,message:e instanceof Error?e.message:String(e)})}}})();
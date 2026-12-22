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
`,t="# RV32I toolchain files\r\n\r\nC and C++ programs for the RV32I template (`src/presets/rv32i`) are built with clang and lld from LLVM, plus the\r\nsmall files in this folder. These files are under the MIT license (see `LICENSE`), not the GPL of the rest of the\r\napp, so the programs you build with them are yours.\r\n\r\n| File | What it does |\r\n| --- | --- |\r\n| `crt0.S` | Start-up code: sets the stack, clears `.bss`, runs the global constructors (`.init_array`), calls `main` and writes its return value to EXIT. |\r\n| `lds-rv32i.ld` | Linker script. `.text` goes to the ROM at 0. `.rodata`, `.init_array`, `.data`, `.bss` and the stack go to the RAM at `0x1000_0000`. |\r\n| `lds-rt.c` | Run-time functions, because RV32I has no M extension: 32 and 64-bit multiply and divide, 64-bit shifts, `memcpy`, `memmove`, `memset`, `memcmp`, `strlen`, and the C++ stubs. |\r\n| `lds.h` | The template's I/O: `putchar`, `puts`, `print`, `print_int`, `print_hex`, `out`, `out_decimal`, `switches`, `cycles`, `exit`. The game console's I/O: `draw_pixel`, `fill_rect`, `clear_screen`, `read_input`, `read_input_raw`, `play_tone`, `stop_tone`, and the timing helpers `wait_until`, `wait_cycles`, `frame_wait`. |\r\n| `string.h` | Declarations of the memory and string functions in `lds-rt.c`. |\r\n| `build.json` | The compiler flags. The app and the tests both read this file. |\r\n\r\n## Memory map\r\n\r\nThe template is Harvard: the core fetches instructions from the ROM, and loads and stores reach only the RAM and\r\nthe MMIO. That is why read-only data lives in the RAM. The loader writes the RAM image straight into the RAM, so\r\n`crt0` needs no copy loop.\r\n\r\n| Address | Size | What |\r\n| --- | --- | --- |\r\n| `0x0000_0000` | 64 KB | ROM: code |\r\n| `0x1000_0000` | 64 KB | RAM: data, then the stack from the top down |\r\n| `0xF000_0000` | | MMIO: `+0` OUT, `+4` TTY, `+8` switches, `+C` cycle counter, `+10` EXIT |\r\n\r\nThe RV32I Game Console preset adds three registers. On the plain template a write to them does nothing and a read\r\ngives undefined bits.\r\n\r\n| Register | Read | Write |\r\n| --- | --- | --- |\r\n| `+14` VIDEO | the screen size, `width \\| height << 8` (32 x 32) | one pixel: `colour << 16 \\| y << 8 \\| x`, 16 colours (`LDS_BLACK` ... `LDS_WHITE`) |\r\n| `+18` INPUT / TONE | the buttons LEFT, RIGHT, UP, DOWN, A, B in bits 0-5, the joystick X in bits 11:8 and Y in 15:12 | the buzzer: bit 4 on, bits 3:0 the note |\r\n| `+1C` CLEAR | 0 | blanks the screen |\r\n\r\nOne instruction takes one clock cycle, and the circuit runs a few thousand of them a second. A game should draw only\r\nthe cells that change and take its pace from `cycles()`.\r\n\r\n## Building by hand\r\n\r\n```sh\r\nclang --target=riscv32-unknown-elf -march=rv32i -mabi=ilp32 -ffreestanding -nostdlib \\\r\n  -ffunction-sections -fdata-sections -fuse-ld=lld -Wl,--gc-sections -Wall -O2 \\\r\n  -I toolchain/rv32i -T toolchain/rv32i/lds-rv32i.ld \\\r\n  toolchain/rv32i/crt0.S toolchain/rv32i/lds-rt.c main.c -o main.elf\r\n```\r\n\r\nFor C++ sources, add `-fno-exceptions -fno-rtti -fno-threadsafe-statics`.\r\n\r\n## Limits\r\n\r\n- There is no C library: no `printf` and no `malloc`. Use the functions in `lds.h`.\r\n- In C++, write `int main()`. `lds.h` declares it `extern \"C\"`, so `crt0` can call it.\r\n- C++ has no exceptions, no RTTI and no heap. `operator delete` is an empty stub. Destructors of globals never run, because the program ends at EXIT.\r\n- Division by zero and `INT_MIN / -1` give the RISC-V M extension results: `x / 0 = -1`, `x % 0 = x`.\r\n",n=`{
  "comment": "How a C / C++ program for the RV32I template is built: clang <common> <cxx if any C++ source> <optimization> -I<this folder> -T <linkerScript> <runtime...> <sources...> -o <out.elf>. Read by the desktop app (electron/rv32iCompiler.cjs), by the web edition's WebAssembly clang (src/tools/rv32iClang/core.ts) and by tests/rv32i-c.",
  "common": [
    "--target=riscv32-unknown-elf",
    "-march=rv32i",
    "-mabi=ilp32",
    "-ffreestanding",
    "-nostdlib",
    "-ffunction-sections",
    "-fdata-sections",
    "-fuse-ld=lld",
    "-Wl,--gc-sections",
    "-Wall"
  ],
  "cxx": ["-fno-exceptions", "-fno-rtti", "-fno-threadsafe-statics"],
  "optimization": "-O2",
  "linkerScript": "lds-rv32i.ld",
  "runtime": ["crt0.S", "lds-rt.c"],
  "headers": ["lds.h", "string.h"]
}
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
`,i=`/* SPDX-License-Identifier: MIT
 * lds-rt.c: the run-time support the compiler calls on RV32I (no M extension, no C library).
 *   multiplication and division: __mulsi3, __divsi3, __udivsi3, __modsi3, __umodsi3 and the 64-bit
 *     __muldi3, __divdi3, __udivdi3, __moddi3, __umoddi3. Division by zero and INT_MIN / -1 give what the RISC-V M
 *     extension gives: x / 0 = -1 (all ones), x % 0 = x, INT_MIN / -1 = INT_MIN, INT_MIN % -1 = 0.
 *   64-bit shifts: __ashldi3, __lshrdi3, __ashrdi3
 *   memory and strings (declared in string.h): memcpy, memmove, memset, memcmp, strlen
 *   C++: __cxa_atexit (destructors of globals never run: the program ends at EXIT), __cxa_pure_virtual, __dso_handle,
 *     an empty operator delete (no heap)
 * No function here uses * / % on its own type: the compiler would turn them into calls back to these. */
#include <stddef.h>
#include <stdint.h>

/* An empty barrier in the loops below: keeps the optimizer from turning them back into memcpy / memset calls */
#define LDS_KEEP_LOOP() __asm__ volatile("" ::: "memory")

/* ---- 32-bit ---- */

uint32_t __mulsi3(uint32_t a, uint32_t b) {
  uint32_t r = 0;
  while (b) {
    if (b & 1u) r += a;
    a <<= 1;
    b >>= 1;
  }
  return r;
}

static uint32_t udivmod32(uint32_t n, uint32_t d, uint32_t *rem) {
  if (d == 0) {
    *rem = n;
    return 0xffffffffu;
  }
  uint32_t q = 0, r = 0;
  for (int i = 31; i >= 0; i--) {
    r = (r << 1) | ((n >> i) & 1u);
    if (r >= d) {
      r -= d;
      q |= 1u << i;
    }
  }
  *rem = r;
  return q;
}

uint32_t __udivsi3(uint32_t n, uint32_t d) {
  uint32_t r;
  return udivmod32(n, d, &r);
}

uint32_t __umodsi3(uint32_t n, uint32_t d) {
  uint32_t r;
  udivmod32(n, d, &r);
  return r;
}

int32_t __divsi3(int32_t n, int32_t d) {
  if (d == 0) return -1;
  uint32_t un = n < 0 ? 0u - (uint32_t)n : (uint32_t)n;
  uint32_t ud = d < 0 ? 0u - (uint32_t)d : (uint32_t)d;
  uint32_t r;
  uint32_t q = udivmod32(un, ud, &r);
  return (int32_t)((n < 0) != (d < 0) ? 0u - q : q);
}

int32_t __modsi3(int32_t n, int32_t d) {
  if (d == 0) return n;
  uint32_t un = n < 0 ? 0u - (uint32_t)n : (uint32_t)n;
  uint32_t ud = d < 0 ? 0u - (uint32_t)d : (uint32_t)d;
  uint32_t r;
  udivmod32(un, ud, &r);
  return (int32_t)(n < 0 ? 0u - r : r);
}

/* ---- 64-bit ---- */

uint64_t __ashldi3(uint64_t a, int b) {
  uint32_t lo = (uint32_t)a, hi = (uint32_t)(a >> 32);
  b &= 63;
  if (b == 0) return a;
  if (b >= 32) {
    hi = lo << (b - 32);
    lo = 0;
  } else {
    hi = (hi << b) | (lo >> (32 - b));
    lo <<= b;
  }
  return ((uint64_t)hi << 32) | lo;
}

uint64_t __lshrdi3(uint64_t a, int b) {
  uint32_t lo = (uint32_t)a, hi = (uint32_t)(a >> 32);
  b &= 63;
  if (b == 0) return a;
  if (b >= 32) {
    lo = hi >> (b - 32);
    hi = 0;
  } else {
    lo = (lo >> b) | (hi << (32 - b));
    hi >>= b;
  }
  return ((uint64_t)hi << 32) | lo;
}

int64_t __ashrdi3(int64_t a, int b) {
  uint32_t lo = (uint32_t)a;
  int32_t hi = (int32_t)(a >> 32);
  b &= 63;
  if (b == 0) return a;
  if (b >= 32) {
    lo = (uint32_t)(hi >> (b - 32));
    hi >>= 31;
  } else {
    lo = (lo >> b) | ((uint32_t)hi << (32 - b));
    hi >>= b;
  }
  return (int64_t)(((uint64_t)(uint32_t)hi << 32) | lo);
}

uint64_t __muldi3(uint64_t a, uint64_t b) {
  uint64_t r = 0;
  while (b) {
    if (b & 1u) r += a;
    a <<= 1;
    b >>= 1;
  }
  return r;
}

static uint64_t udivmod64(uint64_t n, uint64_t d, uint64_t *rem) {
  if (d == 0) {
    *rem = n;
    return ~(uint64_t)0;
  }
  uint64_t q = 0, r = 0;
  for (int i = 63; i >= 0; i--) {
    r = (r << 1) | ((n >> i) & 1u);
    if (r >= d) {
      r -= d;
      q |= (uint64_t)1 << i;
    }
  }
  *rem = r;
  return q;
}

uint64_t __udivdi3(uint64_t n, uint64_t d) {
  uint64_t r;
  return udivmod64(n, d, &r);
}

uint64_t __umoddi3(uint64_t n, uint64_t d) {
  uint64_t r;
  udivmod64(n, d, &r);
  return r;
}

int64_t __divdi3(int64_t n, int64_t d) {
  if (d == 0) return -1;
  uint64_t un = n < 0 ? 0u - (uint64_t)n : (uint64_t)n;
  uint64_t ud = d < 0 ? 0u - (uint64_t)d : (uint64_t)d;
  uint64_t r;
  uint64_t q = udivmod64(un, ud, &r);
  return (int64_t)((n < 0) != (d < 0) ? 0u - q : q);
}

int64_t __moddi3(int64_t n, int64_t d) {
  if (d == 0) return n;
  uint64_t un = n < 0 ? 0u - (uint64_t)n : (uint64_t)n;
  uint64_t ud = d < 0 ? 0u - (uint64_t)d : (uint64_t)d;
  uint64_t r;
  udivmod64(un, ud, &r);
  return (int64_t)(n < 0 ? 0u - r : r);
}

/* ---- memory and strings ---- */

void *memcpy(void *dst, const void *src, size_t n) {
  unsigned char *d = (unsigned char *)dst;
  const unsigned char *s = (const unsigned char *)src;
  if ((((uintptr_t)d | (uintptr_t)s) & 3u) == 0) {
    for (; n >= 4; n -= 4, d += 4, s += 4) {
      *(uint32_t *)d = *(const uint32_t *)s;
      LDS_KEEP_LOOP();
    }
  }
  for (; n; n--) {
    *d++ = *s++;
    LDS_KEEP_LOOP();
  }
  return dst;
}

void *memmove(void *dst, const void *src, size_t n) {
  unsigned char *d = (unsigned char *)dst;
  const unsigned char *s = (const unsigned char *)src;
  if (d == s || n == 0) return dst;
  if (d < s || d >= s + n) return memcpy(dst, src, n);
  while (n) {
    n--;
    d[n] = s[n];
    LDS_KEEP_LOOP();
  }
  return dst;
}

void *memset(void *dst, int c, size_t n) {
  unsigned char *d = (unsigned char *)dst;
  uint32_t b = (uint8_t)c;
  if (((uintptr_t)d & 3u) == 0) {
    uint32_t w = b | (b << 8) | (b << 16) | (b << 24);
    for (; n >= 4; n -= 4, d += 4) {
      *(uint32_t *)d = w;
      LDS_KEEP_LOOP();
    }
  }
  for (; n; n--) {
    *d++ = (unsigned char)b;
    LDS_KEEP_LOOP();
  }
  return dst;
}

int memcmp(const void *a, const void *b, size_t n) {
  const unsigned char *p = (const unsigned char *)a, *q = (const unsigned char *)b;
  for (; n; n--, p++, q++) {
    if (*p != *q) return *p < *q ? -1 : 1;
  }
  return 0;
}

size_t strlen(const char *s) {
  const char *p = s;
  while (*p) {
    p++;
    LDS_KEEP_LOOP();
  }
  return (size_t)(p - s);
}

/* ---- C++ ---- */

void *__dso_handle = 0;

int __cxa_atexit(void (*fn)(void *), void *arg, void *dso) {
  (void)fn;
  (void)arg;
  (void)dso;
  return 0;
}

__attribute__((noreturn)) void exit(int code);

/* A call to a pure virtual function: ends the program with code -1 */
void __cxa_pure_virtual(void) { exit(-1); }

/* operator delete(void *) and operator delete(void *, size_t): a class with a virtual destructor refers to them.
 * There is no heap, so they do nothing; weak, so a program with its own allocator can define them. */
__attribute__((weak)) void _ZdlPv(void *p) { (void)p; }
__attribute__((weak)) void _ZdlPvj(void *p, size_t n) {
  (void)p;
  (void)n;
}
`,a=`/* SPDX-License-Identifier: MIT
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
`,o=`/* SPDX-License-Identifier: MIT\r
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
static inline int putchar(int c) {\r
  LDS_TTY = (unsigned int)c & 0xffu;\r
  return c & 0xff;\r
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
`,s=`/* SPDX-License-Identifier: MIT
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
`;function c(e){return typeof e!=`string`||e.length===0||e.length>260||e.includes(`\0`)||e.includes(`:`)||e.startsWith(`/`)||e.startsWith(`\\`)?!1:e.split(/[\\/]/).every(e=>e!==``&&e!==`.`&&e!==`..`)}let l=`toolchain/rv32i`,u=/^(.+?):(\d+):(?:(\d+):)? (fatal error|error|warning|note|remark): (.*)$/,d=/^(?:clang(?:\+\+)?|clang-\d+)(?:\.exe)?: (fatal error|error|warning|note): (.*)$/i,f=/^(?:ld\.lld|lld|ld)(?:\.exe)?: (error|warning): (.*)$/i,p=/^(?:In file included from|\s+from) (.+?):(\d+):?$/,m=/^>>> (?:referenced by|defined at) (.+?)(?::(\d+))?(?: \((.*)\))?$/,h=/^\d+ (?:errors?|warnings?)(?: and \d+ (?:errors?|warnings?))? generated\.$/,g=e=>String(e).replace(/\\/g,`/`);function _(e,t,n){if(!t)return null;let r=g(t).replace(/\/+$/,``)+`/`,i=n?e.toLowerCase():e,a=n?r.toLowerCase():r;return i.startsWith(a)?e.slice(r.length):null}function v({srcDir:e,tmpDir:t,toolchainDir:n,isWin:r=!1}={}){return i=>{let a=g(i).trim(),o=_(a,e,r);if(o!==null)return{file:o,system:!1};let s=_(a,n,r);if(s!==null)return{file:`${l}/${s}`,system:!0};let c=_(a,t,r);if(c!==null)return{file:c,system:!1};for(;a.startsWith(`./`);)a=a.slice(2);return{file:a,system:!1}}}function y(e,{srcDir:t,tmpDir:n,toolchainDir:r,isWin:i=!1}={}){let a=String(e),o=(e,t)=>{if(e)for(let n of/* @__PURE__ */ new Set([e,g(e)])){let e=n.replace(/[\\/]+$/,``).replace(/[.*+?^${}()|[\]\\]/g,`\\$&`);a=a.replace(RegExp(`${e}[\\\\/]`,i?`gi`:`g`),t)}};return o(r,`${l}/`),o(t,``),o(n,``),a}function b(e,t={}){let n=v(t),r=e=>y(e,t),i=String(e||``).replace(/\r\n?/g,`
`).split(`
`),a=[],o=[],s=null;for(let e of i){if(e.trim()===``||h.test(e.trim()))continue;let t=p.exec(e);if(t){o.push({file:n(t[1]).file,line:Number(t[2])});continue}if(s&&e.startsWith(`>>>`)){let t=m.exec(e.trim());if(t&&!/\.o$/i.test(t[1])){let e=n(t[1]),r=t[2]?Number(t[2]):null;s.file===null?(s.file=e.file,s.line=r,e.system&&(s.system=!0)):(s.related||=[]).push({file:e.file,line:r})}continue}s=null;let i=f.exec(e);if(i){s={file:null,line:null,col:null,severity:i[1].toLowerCase(),message:r(i[2]),tool:`ld.lld`},a.push(s),o=[];continue}let c=d.exec(e);if(c){let e=c[1].toLowerCase(),t=e===`fatal error`?`error`:e;a.push({file:null,line:null,col:null,severity:t,message:r(c[2]),tool:`clang`}),o=[];continue}let l=u.exec(e);if(l){let e=n(l[1]),t=l[4],i=t===`fatal error`?`error`:t===`remark`?`note`:t,s={file:e.file,line:Number(l[2]),col:l[3]?Number(l[3]):null,severity:i,message:r(l[5]),tool:`clang`};e.system&&(s.system=!0),o.length&&(s.includedFrom=o),o=[],a.push(s)}}return a.some(e=>e.tool===`ld.lld`&&e.severity===`error`)?a.filter(e=>!(e.tool===`clang`&&e.file===null&&/^linker command failed/.test(e.message))):a}function x(e,t){return n=>new Promise((r,i)=>{e({...n,instantiateWasm(e,n){return WebAssembly.instantiate(t,e).then(e=>n(e,t),i),{}}}).then(r,i)})}let S=[`-O0`,`-O1`,`-O2`,`-Os`],C=/\.(c|cc|cpp|cxx|s)$/i,w=/\.(h|hh|hpp|hxx|inc)$/i,T=/\.(cc|cpp|cxx)$/i,E=/\.S$/,D={files:64,fileBytes:1048576,inputBytes:4194304,elfBytes:16777216,logBytes:1048576},O=`/lds`,k=`${O}/src`,A=`${O}/tmp`,j=`${O}/toolchain/rv32i`,M=`/resource`,N={srcDir:k,tmpDir:A,toolchainDir:j,isWin:!1},P=(e,t,n)=>({ok:!1,error:{kind:e,message:t},log:``,diagnostics:[],...n}),F=e=>typeof e==`string`?new TextEncoder().encode(e).length:e.length;function I(e){return e.filter(e=>e.startsWith(`-Wl,`)).flatMap(e=>e.slice(4).split(`,`))}function L(e){return e.filter(e=>!e.startsWith(`-Wl,`)&&!e.startsWith(`-fuse-ld=`))}async function R(e,t,n,r,i,a,o){let s=``,c=e=>{if(o.left<=0)return;let t=`${e}\n`;o.left-=t.length,s+=t},l=await e({noInitialRun:!0,thisProgram:t,print:c,printErr:c}),u=(e,t)=>{let n=e.split(`/`).slice(0,-1).join(`/`);n&&l.FS.mkdirTree(n),l.FS.writeFile(e,t)};for(let[e,t]of Object.entries(r))u(e,t);for(let e of i)l.FS.mkdirTree(e.split(`/`).slice(0,-1).join(`/`));l.FS.mkdirTree(a),l.FS.chdir(a);let d;try{d=l.callMain(n)}catch(e){let n=e?.status;typeof n==`number`?d=n:(d=134,c(`${t}: error: the compiler stopped: ${e instanceof Error?e.message:String(e)}`))}let f={};for(let e of i)try{f[e]=l.FS.readFile(e)}catch{}return{exitCode:d,output:s,files:f}}async function z(e,t,n,r={}){let i=Date.now(),a=n.optimization;if(a!==void 0&&!S.includes(a))return P(`bad-request`,`Unknown optimization level`);let o=n.files&&typeof n.files==`object`&&!Array.isArray(n.files)?Object.entries(n.files):[];if(o.length===0)return P(`bad-request`,`No source files`);if(o.length>D.files)return P(`bad-request`,`Too many files`);let s=0,l=/* @__PURE__ */ new Set;for(let[e,t]of o){if(!c(e))return P(`bad-request`,`Unsafe file name: ${e}`);if(!C.test(e)&&!w.test(e))return P(`bad-request`,`Not a C / C++ source or header: ${e}`);let n=e.replace(/\\/g,`/`).toLowerCase();if(l.has(n))return P(`bad-request`,`Duplicate file name: ${e}`);if(l.add(n),typeof t!=`string`&&!(t instanceof Uint8Array))return P(`bad-request`,`Bad file data: ${e}`);let r=F(t);if(r>D.fileBytes)return P(`bad-request`,`File too large: ${e}`);s+=r}if(s>D.inputBytes)return P(`bad-request`,`Source files too large`);let u=o.map(([e])=>e.replace(/\\/g,`/`)).filter(e=>C.test(e));if(u.length===0)return P(`bad-request`,`No file to compile (only headers)`);let{build:d}=t,f={};for(let[e,t]of o)f[`${k}/${e.replace(/\\/g,`/`)}`]=t;for(let[e,n]of Object.entries(t.files))f[`${j}/${e}`]=n;let p={...f};for(let[t,n]of Object.entries(e.resource))p[`${M}/include/${t}`]=n;let m=[...d.runtime.map(e=>({path:`${j}/${e}`,label:`${j}/${e}`})),...u.map(e=>({path:e,label:e}))],h=u.some(e=>T.test(e)),g=[...L(d.common),...h?d.cxx:[],a||d.optimization,`-fno-color-diagnostics`,`-fmessage-length=0`,`-resource-dir`,M,`-I${j}`],_={left:D.logBytes},v=``,x=!1,z={},B=m.length+1;for(let[t,n]of m.entries()){r.onStep?.({tool:`clang`,file:n.label,index:t,total:B});let i=n.path.split(`/`).pop(),a=`${A}/${t}-${i.replace(/\.[^.]+$/,``)}.o`,o=n.path,s={},c=[];if(E.test(i)){let r=`${A}/${t}-${i}.s`,a=await R(e.clang,`clang`,[...g,`-E`,`-x`,`assembler-with-cpp`,n.path,`-o`,r],p,[r],k,_);if(v+=a.output,a.exitCode!==0||!a.files[r]){x=!0;continue}o=r,s={[r]:a.files[r]},c=[`-x`,`assembler`]}/\.s$/i.test(i)&&(c=[`-Qunused-arguments`,...c]);let l=await R(e.clang,`clang`,[...g,`-c`,...c,o,`-o`,a],{...p,...s},[a],k,_);v+=l.output,l.exitCode!==0||!l.files[a]?x=!0:z[a]=l.files[a]}if(_.left<=0)return P(`output-limit`,`Too much compiler output`,{log:y(v,N).trim(),durationMs:Date.now()-i});let V;if(!x){r.onStep?.({tool:`ld.lld`,file:`program.elf`,index:m.length,total:B});let t=`${O}/out/program.elf`,n=[`-Bstatic`,`-m`,`elf32lriscv`,`-X`,`-T`,`${j}/${d.linkerScript}`,...I(d.common),...Object.keys(z),`-o`,t],a=await R(e.lld,`ld.lld`,n,{...f,...z},[t],k,_);if(v+=a.output,_.left<=0)return P(`output-limit`,`Too much compiler output`,{log:y(v,N).trim(),durationMs:Date.now()-i});a.exitCode===0&&a.files[t]&&(V=a.files[t])}let H=v.replace(/\r\n/g,`
`).trim(),U={log:y(H,N),diagnostics:b(H,N),durationMs:Date.now()-i};return V?V.length>D.elfBytes?P(`output-limit`,`The ELF file is too large`,U):{ok:!0,elf:V,...U}:{ok:!1,...U}}var B={comment:`How a C / C++ program for the RV32I template is built: clang <common> <cxx if any C++ source> <optimization> -I<this folder> -T <linkerScript> <runtime...> <sources...> -o <out.elf>. Read by the desktop app (electron/rv32iCompiler.cjs), by the web edition's WebAssembly clang (src/tools/rv32iClang/core.ts) and by tests/rv32i-c.`,common:[`--target=riscv32-unknown-elf`,`-march=rv32i`,`-mabi=ilp32`,`-ffreestanding`,`-nostdlib`,`-ffunction-sections`,`-fdata-sections`,`-fuse-ld=lld`,`-Wl,--gc-sections`,`-Wall`],cxx:[`-fno-exceptions`,`-fno-rtti`,`-fno-threadsafe-statics`],optimization:`-O2`,linkerScript:`lds-rv32i.ld`,runtime:[`crt0.S`,`lds-rt.c`],headers:[`lds.h`,`string.h`]};let V=/* #__PURE__ */ Object.assign({"../../../toolchain/rv32i/LICENSE":e,"../../../toolchain/rv32i/README.md":t,"../../../toolchain/rv32i/build.json":n,"../../../toolchain/rv32i/crt0.S":r,"../../../toolchain/rv32i/lds-rt.c":i,"../../../toolchain/rv32i/lds-rv32i.ld":a,"../../../toolchain/rv32i/lds.h":o,"../../../toolchain/rv32i/string.h":s});function H(){let e=B,t=Object.fromEntries(Object.entries(V).map(([e,t])=>[e.split(`/`).pop(),t])),n={};for(let r of[...e.runtime,...e.headers??[],e.linkerScript]){if(typeof t[r]!=`string`)throw Error(`toolchain/rv32i/${r} is missing from the bundle`);n[r]=t[r]}return{build:e,files:n}}let U=self,W=e=>U.postMessage(e);var G=class extends Error{kind;constructor(e,t){super(t),this.kind=e}};let K=e=>[...new Uint8Array(e)].map(e=>e.toString(16).padStart(2,`0`)).join(``);async function q(e){let t=Object.keys(e.pins),n=t.reduce((t,n)=>t+e.pins[n].bytes,0),r={},i=()=>W({type:`download`,id:e.id,loaded:Object.values(r).reduce((e,t)=>e+t,0),total:n}),a=null;try{a=e.cacheName&&typeof caches<`u`?await caches.open(e.cacheName):null}catch{a=null}return Object.fromEntries(await Promise.all(t.map(async t=>{let n=e.pins[t],o=new URL(t,e.baseUrl).href,s=async e=>e.length===n.bytes&&K(await crypto.subtle.digest(`SHA-256`,e))===n.sha256,c=a?await a.match(o):void 0;if(c){let e=new Uint8Array(await c.arrayBuffer());if(await s(e))return r[t]=n.bytes,i(),[t,e];await a?.delete(o)}let l;try{l=await fetch(o)}catch(e){throw new G(`download`,`${t}: ${e instanceof Error?e.message:String(e)}`)}if(!l.ok||!l.body)throw new G(`download`,`${t}: HTTP ${l.status}`);let u=l.body.getReader(),d=[],f=0;for(;;){let{done:e,value:a}=await u.read();if(e)break;d.push(a),f+=a.length,r[t]=Math.min(f,n.bytes),i()}let p=new Uint8Array(f),m=0;for(let e of d)p.set(e,m),m+=e.length;if(!await s(p))throw new G(`integrity`,`${t}: the file does not match its pinned SHA-256`);try{await a?.put(o,new Response(p,{headers:{"Content-Type":l.headers.get(`Content-Type`)??`application/octet-stream`}}))}catch{}return[t,p]})))}async function J(e){let t=URL.createObjectURL(new Blob([e],{type:`text/javascript`}));try{return(await import(
/* @vite-ignore */
t)).default}finally{URL.revokeObjectURL(t)}}let Y=null;async function X(e){let t=await q(e),[n,r,i,a]=await Promise.all([J(t[`clang.mjs`]),J(t[`lld.mjs`]),WebAssembly.compile(t[`clang.wasm`]),WebAssembly.compile(t[`lld.wasm`])]);return{clang:x(n,i),lld:x(r,a),resource:JSON.parse(new TextDecoder().decode(t[`resource.json`]))}}U.onmessage=async e=>{let t=e.data;if(t?.type===`compile`)try{Y??=X(t);let e;try{e=await Y}catch(e){throw Y=null,e}let n=await z(e,H(),{files:t.files,optimization:t.optimization},{onStep:e=>W({type:`step`,id:t.id,...e})});W({type:`done`,id:t.id,result:n})}catch(e){let n=e instanceof G?e.kind:`internal`;W({type:`failed`,id:t.id,kind:n,message:e instanceof Error?e.message:String(e)})}}})();
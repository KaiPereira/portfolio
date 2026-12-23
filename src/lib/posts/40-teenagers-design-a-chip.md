---
title: "40 Teenagers Design a Chip"
date: "2026-12-16"
description: "I recently organized the fabrication of the first teenager only, multi-project chip through Wafer.Space with 40 unique designs!"
type: "project"
---
# 40 Teenagers Design a Chip

![A render of our chip](images/Group%207(5).webp)

The cost of manufacturing chips has gone down significantly for hobbyists with the introduction of the open source PDKs for GF180MCU and SKY130A. Tiny Tapeout will manufacture individual chips alongside a devkit for a couple hundred dollars, but at the scale of impacting hundreds of teenagers, that's economically infeasible.

Introducing [Wafer.Space](https://wafer.space/)! We can get 1000 chips fabricated for $3,500 - $9,500 (only $3.5 to $9.5 per chip!!!) depending on how large you want your chip to be and then we can just make our own custom devkit to use the chip on. But the problem is that you can only have one person's design on this chip, right?

![Photo of the Tiny Tapeout devkit](images/Pasted%20image%2020261218105311.webp)

*Example of the Tiny Tapeout devkit with the die wire-bonded onto the COB (chip on board) breakout.*

Well we can actually separate the usable area of the chip into 160 "tiles" that get multiplexed to the IO pins. We then give each person one, or many tiles (for more complex projects) and then a few configurable control pins choose which design is using the IO pins at any moment. 

![Render of the individualized chip tiles on the shared chip](images/Pasted%20image%2020261221104637.webp)

So after building off of the Tiny Tapeout architecture and workflows, we've created our first multi-project chip, made entirely by teenagers at Hack Club. The projects on this chip range from ternary CPU implementations to little VGA games and it's being manufactured as we speak!

## Chip tile template

Everyone who wanted a spot on the chip needed to follow a specific template so that we could take all the individual submissions and then build them into the massive shared chip automatically and efficiently. Our chip uses the open source GlobalFoundries 180nm PDK (process design kit) which essentially contains all the design rules, models and cell libraries needed to manufacture your own chips with this process. 

Tiny Tapeout then takes this farther and has open sourced workflows and templates that make it dead easy to generate our physical chip designs with all of our physical logic gates from a design written in an HDL (hardware description language), which lets you declare the structure, behavior and timing of digital circuits. Pretty cool right :D 

![Visualization of the logic gates on a VGA clock submission](images/Pasted%20image%2020261218012814.webp)

This is an example of one tile for a VGA clock design. Each of these colors represents a different layer of the chip and together, form all of the logic gates of our chip! The smaller square shows the cross-section of all the logic gates in one small area. If you have some spare time, I'd highly suggest [learning how to draw your own logic gates](https://tinytapeout.com/siliwiz/resistors/), it's super cool!!

The configuration for the template is quite simple. First you fill out a bit of info about your chip in  `info.yaml`:

```
# Tiny Tapeout project information
project:
  title:        "VGA clock with monochrome stylized segments"      # Project title
  author:       "Clément G (Silkscreen Studio)"      # Your name
  discord:      ""      # Your discord username, for communication and automatically assigning you a Tapeout role (optional)
  description:  "a VGA clock, black and white stylized segments, with many configurable features"      # One line description of what your project does
  language:     "Verilog" # other examples include SystemVerilog, Amaranth, VHDL, etc
  clock_hz:     25175000       # Clock frequency in Hz (or 0 if not applicable)

  # How many tiles your design occupies? A single tile is about 340x160 uM.
  tiles: "1x1"          # Valid values: 1x1, 1x2, 2x2, 3x2, 4x2, 3x4 or 4x4

  # Your top module name must start with "tt_um_". Make it unique by including your github username:
  top_module:  "tt_um_silkscreen_studio_clock"

  # List your project's source files here.
  # Source files must be in ./src and you must list each source file separately, one per line.
  # Don't forget to also update `PROJECT_SOURCES` in test/Makefile.
  source_files:
    - "project.v"

# The pinout of your project. Leave unused pins blank. DO NOT delete or add any pins.
# This section is for the datasheet/website. Use descriptive names (e.g., RX, TX, MOSI, SCL, SEG_A, etc.).
pinout:
  # Inputs
  ui[0]: "EXT_CLK"
  ui[1]: "CLK_SEL"
  ui[2]: "SEC_PLUS"
  ui[3]: "MIN_PLUS"
  ui[4]: "HOUR_PLUS"
  ui[5]: "SEC_DIGITS_EN"
  ui[6]: "INVERT"
  ui[7]: "SHADOW_EN"

  # Outputs
  uo[0]: "R_1 (=> BW_out)"
  uo[1]: "G_1 (=> BW_out)"
  uo[2]: "B_1 (=> BW_out)"
  uo[3]: "V_SYNC"
  uo[4]: "R_0 (=> BW_out_faint)"
  uo[5]: "G_0 (=> BW_out_faint)"
  uo[6]: "B_0 (=> BW_out_faint)"
  uo[7]: "H_SYNC"

  # Bidirectional pins
  uio[0]: "FLIP_HORIZ"
  uio[1]: "FLIP_VERT"
  uio[2]: "TRUE_SEAMLESS"
  uio[3]: "SEAMLESS_GAP_FILL"
  uio[4]: "STYLE"
  uio[5]: "STRETCH"
  uio[6]: "BLANK_FIRST_ZERO"
  uio[7]: "PLAIN_LIT"

# Do not change!
yaml_version: 6
```

The clock frequency and amount of tiles you're using are the main important things in the configuration. If you don't have enough tiles, you can't fit all your logic gates in your allotted space and if your designs clock frequency is too high, you'll get setup time violations which results in internal logic failures and then the rest of the config is pretty self-explanatory. 

Just note that the clock value is meant to declare your intended speed and the speed your chip is actually built and checked for is set by clock_period in src/config.json. 

## RTL design

Next, you need to actually design your chip using a HDL. Verilog is classically used in the Tiny Tapeout templates because it's easy to use with lots of known documentation and supported by the Tiny Tapeout workflows. We call this process, register-transfer level design or RTL!

The template allows you to access the pins of the chip and then it's pretty straightforward to write your design over it using your chosen hardware description language:

```
module tt_um_example (
    input  wire [7:0] ui_in,    // Dedicated inputs
    output wire [7:0] uo_out,   // Dedicated outputs
    input  wire [7:0] uio_in,   // IOs: Input path
    output wire [7:0] uio_out,  // IOs: Output path
    output wire [7:0] uio_oe,   // IOs: Enable path (active high: 0=input, 1=output)
    input  wire       ena,      // always 1 when the design is powered, so you can ignore it
    input  wire       clk,      // clock
    input  wire       rst_n     // reset_n - low to reset
);


  // Put your chip design right here :D 
  

  // All output pins must be assigned. If not used, assign to 0.
  assign uo_out  = ui_in + uio_in;  // Example: ou_out is the sum of ui_in and uio_in
  assign uio_out = 0;
  assign uio_oe  = 0;

  // List all unused inputs to prevent warnings
  wire _unused = &{ena, clk, rst_n, 1'b0};

endmodule
```

## Digital testbench simulations

Now you're probably thinking that you can't just visually stare at the logic gates of your chip in order to see what it's doing and this is where the simulation comes in! 

The behavior of our chip is driven by the logic architecture, clock signals and external inputs, so we analyze the waveforms to make sure everything's working correctly.

![Waveforms of the VGA clock design](images/Pasted%20image%2020261218115628.webp)

*Some of the waveforms of [Clément's VGA clock](https://futuristic-vga-clock-on-asic.vercel.app), pretty cool huh*

You can analyze these manually by eye but on more complicated chips, you'll want to write tests that assert certain inputs and check the outputs to see if they match using a Python tool called Cocotb.

## Hardening

Next, we need to convert our RTL design into layout files that are ready to be manufactured by the foundry. LibreLane is commonly used by open-source enthusiasts to do so, and it's what Tiny Tapeout uses in their automated workflows.

Hardening encompasses a couple key steps:
- **Synthesis**, which converts your HDL (verilog for us) to real logic gates based off of the GlobalFoundries 180nm standard cell library in our case
- **Floorplanning**, which places down macros (reusable functional blocks for chips like memory and such) and also sets down the die boundaries, pin positions and power grids
- **Placement** which puts down and finds a spot for all of the logic gates
- **Clock tree synthesis**, which distributes the clock while managing skew and latency of the signals
- **Routing**, which connects all of the logic gates on the metal layers
- **Signoff and tapeout**, which runs the design rules and other checks to ensure it's manufacturable and follows the rules from the foundry, checks the timing models and then finally exports your chip as a GDS file which the foundry uses to manufacture your chip

![Hardened design of a VGA playback ASIC](images/Pasted%20image%2020261222180201.webp)

*Example of the GDS of a [project from Arca](https://arcaege.dev/2026/12/05/vga-playback-asic.html) that plays videos from SPI flash onto a VGA display*

Every submitted project must have a successfully hardened design and then the multi-project chip will take all of these individually hardened designs and build them together to form the shared chip. 

## Physical FPGA verification

Now these digital simulations sound great in theory but they abstract away the real physics of silicon that matters a lot once you manufacture your own chips and there's a lot you can accidentally skip over until you test it in real life. 

To avoid these problems, we use an FPGA or field programmable gate array that has configurable logic we can rewire into our own designs. So instead of executing instructions sequentially like MCUs, we're responding to the physical signals in real time and can have everything happen in parallel hardware logic all at once. 

I sent everyone who made a design an Icepi Zero because it's a very good board for the price and also made by a fellow Hack Clubber.

![Photo of the VGA clock being tested in real life on an FPGA](images/Pasted%20image%2020261218121059.webp)

If you used a microcontroller to drive this display, it would run one instruction after another and send out a new pixel about 25 million times per second (25.175 MHz for this design) while keeping timing, but on the FPGA/on real hardware, there's no code running, or image stored anywhere, the color of the pixels is just figured out by the logic as the screen needs it.

You also can't just upload your design directly to the FPGA. You need to create a custom top file that essentially describes how the physical pins on the FPGA match to digitally declared pins in your HDL chip design.

```
module top (
    input wire clk,
    input wire [1:0] button,
    input wire pi_mosi,
    output wire pi_miso,
    input wire pi_sclk,
    input wire pi_ce0,
    output wire [4:0] led
);

    // Little LED counter to confirm the design is running
    reg [29:0] clk_count = 0;

    always @(posedge clk) clk_count <= clk_count + 1'b1;

    assign led = clk_count[29:25];

    wire [7:0] uio_in;
    wire [7:0] uio_out;

    assign uio_in[0] = pi_ce0;
    assign uio_in[1] = pi_mosi;
    assign uio_in[2] = 1'b0;
    assign uio_in[3] = pi_sclk;
    assign uio_in[4] = 1'b0;
    assign uio_in[5] = 1'b1;
    assign uio_in[6] = 1'b0;
    assign uio_in[7] = 1'b0;

    assign pi_miso = uio_out[2];

    tt_um_kaipereira_spi_slave dut (
        .ui_in(8'b0),
        .uo_out(),
        .uio_in(uio_in),
        .uio_out(uio_out),
        .uio_oe(),
        .ena(button[0]),
        .clk(clk),
        .rst_n(button[1])
    );
endmodule
```
Our chosen FPGA board, the Icepi Zero, uses the Lattice ECP5 FPGA, so all of the declarations in the top file reference an LPF config file (lattice preference file) which essentially matches signal names to pins and also configures clock constraints and bitstream/other options. 

```
SYSCONFIG CONFIG_IOVOLTAGE=3.3 COMPRESS_CONFIG=ON MCCLK_FREQ=62 MASTER_SPI_PORT=ENABLE SLAVE_SPI_PORT=DISABLE SLAVE_PARALLEL_PORT=DISABLE;

# https://www.latticesemi.com/en/Support/AnswerDatabase/1/9/6/1964
BLOCK RESETPATHS;
BLOCK ASYNCPATHS;

# Clock
LOCATE COMP "clk" SITE "M1";
IOBUF  PORT "clk" IO_TYPE=LVCMOS33 PULLMODE=NONE;
FREQUENCY PORT "clk" 50 MHZ;

# FTDI
LOCATE COMP "usb_tx" SITE "K15"; # Transmit to ftdi
IOBUF  PORT "usb_tx" PULLMODE=UP IO_TYPE=LVCMOS33 DRIVE=4;
LOCATE COMP "usb_rx" SITE "K16"; # Transmit from ftdi
IOBUF  PORT "usb_rx" PULLMODE=UP IO_TYPE=LVCMOS33 DRIVE=4;
LOCATE COMP "usb_rtsn" SITE "L16";
IOBUF  PORT "usb_rtsn" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=DOWN;
LOCATE COMP "usb_dtrn" SITE "L15";
IOBUF  PORT "usb_dtrn" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=DOWN;

# GPIOs
LOCATE COMP "gpio[0]" SITE "G3"; # 27
IOBUF  PORT "gpio[0]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[1]" SITE "K3"; # 28
IOBUF  PORT "gpio[1]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[2]" SITE "T2"; # 3
IOBUF  PORT "gpio[2]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[3]" SITE "R2"; # 5
IOBUF  PORT "gpio[3]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[4]" SITE "R1"; # 7
IOBUF  PORT "gpio[4]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[5]" SITE "E1"; # 29
IOBUF  PORT "gpio[5]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[6]" SITE "F3"; # 31
IOBUF  PORT "gpio[6]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[7]" SITE "G1"; # 26
IOBUF  PORT "gpio[7]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[8]" SITE "H2"; # 24
IOBUF  PORT "gpio[8]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[9]" SITE "J1"; # 21
IOBUF  PORT "gpio[9]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[10]" SITE "L2"; # 19
IOBUF  PORT "gpio[10]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[11]" SITE "G2"; # 23
IOBUF  PORT "gpio[11]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[12]" SITE "J3"; # 32
IOBUF  PORT "gpio[12]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[13]" SITE "E3"; # 33
IOBUF  PORT "gpio[13]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[14]" SITE "P1"; # 8
IOBUF  PORT "gpio[14]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[15]" SITE "N1"; # 10
IOBUF  PORT "gpio[15]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[16]" SITE "H3"; # 36
IOBUF  PORT "gpio[16]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[17]" SITE "R3"; # 11
IOBUF  PORT "gpio[17]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[18]" SITE "N4"; # 12
IOBUF  PORT "gpio[18]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[19]" SITE "E4"; # 35
IOBUF  PORT "gpio[19]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[20]" SITE "F1"; # 38
IOBUF  PORT "gpio[20]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[21]" SITE "F2"; # 40
IOBUF  PORT "gpio[21]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[22]" SITE "P2"; # 15
IOBUF  PORT "gpio[22]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[23]" SITE "M2"; # 16
IOBUF  PORT "gpio[23]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[24]" SITE "L1"; # 18
IOBUF  PORT "gpio[24]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[25]" SITE "J2"; # 22
IOBUF  PORT "gpio[25]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[26]" SITE "D4"; # 37
IOBUF  PORT "gpio[26]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "gpio[27]" SITE "P3"; # 13
IOBUF  PORT "gpio[27]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;

LOCATE COMP "pi_rx" SITE "N1";
IOBUF  PORT "pi_rx" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_tx" SITE "P1";
IOBUF  PORT "pi_tx" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_led" SITE "G3"; # 27
IOBUF  PORT "pi_led" IO_TYPE=LVCMOS33 PULLMODE=DOWN;

LOCATE COMP "pi_miso" SITE "J1";
IOBUF  PORT "pi_miso" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_mosi" SITE "L2";
IOBUF  PORT "pi_mosi" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_sclk" SITE "G2";
IOBUF  PORT "pi_sclk" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_ce0" SITE "H2";
IOBUF  PORT "pi_ce0" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "pi_nirq" SITE "J2"; # GPIO 25
IOBUF  PORT "pi_nirq" IO_TYPE=LVCMOS33 PULLMODE=DOWN;

# LEDs
LOCATE COMP "led[0]" SITE "E13";
IOBUF  PORT "led[0]" IO_TYPE=LVCMOS33 PULLMODE=DOWN DRIVE=4;
LOCATE COMP "led[1]" SITE "D14";
IOBUF  PORT "led[1]" IO_TYPE=LVCMOS33 PULLMODE=DOWN DRIVE=4;
LOCATE COMP "led[2]" SITE "E12";
IOBUF  PORT "led[2]" IO_TYPE=LVCMOS33 PULLMODE=DOWN DRIVE=4;
LOCATE COMP "led[3]" SITE "C13";
IOBUF  PORT "led[3]" IO_TYPE=LVCMOS33 PULLMODE=DOWN DRIVE=4;
LOCATE COMP "led[4]" SITE "D13";
IOBUF  PORT "led[4]" IO_TYPE=LVCMOS33 PULLMODE=DOWN DRIVE=4;

# Buttons
LOCATE COMP "button[0]" SITE "C4";
IOBUF  PORT "button[0]" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "button[1]" SITE "C5";
IOBUF  PORT "button[1]" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;

# FDPI
LOCATE COMP "gpdi_dp[0]" SITE "R13"; # Blue
IOBUF  PORT "gpdi_dp[0]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dn[0]" SITE "T14";
IOBUF  PORT "gpdi_dn[0]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dp[1]" SITE "R15"; # Green
IOBUF  PORT "gpdi_dp[1]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dn[1]" SITE "T15";
IOBUF  PORT "gpdi_dn[1]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dp[2]" SITE "P16"; # Red
IOBUF  PORT "gpdi_dp[2]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dn[2]" SITE "R16";
IOBUF  PORT "gpdi_dn[2]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dp[3]" SITE "R12"; # Clock
IOBUF  PORT "gpdi_dp[3]" IO_TYPE=LVCMOS33D DRIVE=4;
LOCATE COMP "gpdi_dn[3]" SITE "T13";
IOBUF  PORT "gpdi_dn[3]" IO_TYPE=LVCMOS33D DRIVE=4;

LOCATE COMP "gpdi_cec" SITE "R5";
IOBUF  PORT "gpdi_cec" IO_TYPE=LVCMOS33 PULLMODE=NONE PULLMODE=UP DRIVE=4;
LOCATE COMP "gpdi_sck" SITE "T3";
IOBUF  PORT "gpdi_sck" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "gpdi_sda" SITE "T4";
IOBUF  PORT "gpdi_sda" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "gpdi_util" SITE "P5";
IOBUF  PORT "gpdi_util" IO_TYPE=LVCMOS33 PULLMODE=NONE;
LOCATE COMP "gpdi_hpd" SITE "L14";
IOBUF  PORT "gpdi_hpd" IO_TYPE=LVCMOS33 PULLMODE=NONE;

# SD Card
LOCATE COMP "sd_dat[0]" SITE "P14";
IOBUF  PORT "sd_dat[0]" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_dat[1]" SITE "R14";
IOBUF  PORT "sd_dat[1]" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_dat[2]" SITE "M15";
IOBUF  PORT "sd_dat[2]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sd_dat[3]" SITE "M14";
IOBUF  PORT "sd_dat[3]" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;

LOCATE COMP "sd_miso" SITE "P14";
IOBUF  PORT "sd_miso" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_mosi" SITE "N16";
IOBUF  PORT "sd_mosi" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_csn" SITE "M14";
IOBUF  PORT "sd_csn" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;

LOCATE COMP "sd_clk" SITE "P15";
IOBUF  PORT "sd_clk" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_cmd" SITE "N16";
IOBUF  PORT "sd_cmd" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "sd_det" SITE "M16";
IOBUF  PORT "sd_det" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;

# USB
LOCATE COMP "usb_dp[0]" SITE "F15";
IOBUF  PORT "usb_dp[0]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_dn[0]" SITE "E16";
IOBUF  PORT "usb_dn[0]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_pull_dp[0]" SITE "G15";
IOBUF  PORT "usb_pull_dp[0]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_pull_dn[0]" SITE "H14";
IOBUF  PORT "usb_pull_dn[0]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_dp[1]" SITE "J16";
IOBUF  PORT "usb_dp[1]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_dn[1]" SITE "J15";
IOBUF  PORT "usb_dn[1]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_pull_dp[1]" SITE "E14";
IOBUF  PORT "usb_pull_dp[1]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;
LOCATE COMP "usb_pull_dn[1]" SITE "E11";
IOBUF  PORT "usb_pull_dn[1]" IO_TYPE=LVCMOS33 DRIVE=4 PULLMODE=NONE;

# SDRAM
LOCATE COMP "sdram_a[0]" SITE "B10";
IOBUF  PORT "sdram_a[0]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[1]" SITE "A9";
IOBUF  PORT "sdram_a[1]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[2]" SITE "B9";
IOBUF  PORT "sdram_a[2]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[3]" SITE "A8";
IOBUF  PORT "sdram_a[3]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[4]" SITE "B8";
IOBUF  PORT "sdram_a[4]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[5]" SITE "A7";
IOBUF  PORT "sdram_a[5]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[6]" SITE "B7";
IOBUF  PORT "sdram_a[6]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[7]" SITE "A6";
IOBUF  PORT "sdram_a[7]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[8]" SITE "B6";
IOBUF  PORT "sdram_a[8]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[9]" SITE "A5";
IOBUF  PORT "sdram_a[9]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[10]" SITE "A10";
IOBUF  PORT "sdram_a[10]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[11]" SITE "B5";
IOBUF  PORT "sdram_a[11]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_a[12]" SITE "A4";
IOBUF  PORT "sdram_a[12]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;

LOCATE COMP "sdram_dq[0]" SITE "B16";
IOBUF  PORT "sdram_dq[0]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[1]" SITE "C14";
IOBUF  PORT "sdram_dq[1]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[2]" SITE "C16";
IOBUF  PORT "sdram_dq[2]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[3]" SITE "C15";
IOBUF  PORT "sdram_dq[3]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[4]" SITE "D16";
IOBUF  PORT "sdram_dq[4]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[5]" SITE "A15";
IOBUF  PORT "sdram_dq[5]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[6]" SITE "B15";
IOBUF  PORT "sdram_dq[6]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[7]" SITE "A14";
IOBUF  PORT "sdram_dq[7]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[8]" SITE "A2";
IOBUF  PORT "sdram_dq[8]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[9]" SITE "B2";
IOBUF  PORT "sdram_dq[9]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[10]" SITE "E2";
IOBUF  PORT "sdram_dq[10]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[11]" SITE "D1";
IOBUF  PORT "sdram_dq[11]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[12]" SITE "C2";
IOBUF  PORT "sdram_dq[12]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[13]" SITE "C1";
IOBUF  PORT "sdram_dq[13]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[14]" SITE "C3";
IOBUF  PORT "sdram_dq[14]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dq[15]" SITE "B1";
IOBUF  PORT "sdram_dq[15]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;

LOCATE COMP "sdram_ba[0]" SITE "A11";
IOBUF  PORT "sdram_ba[0]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_ba[1]" SITE "B11";
IOBUF  PORT "sdram_ba[1]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;

LOCATE COMP "sdram_dqm[0]" SITE "B14";
IOBUF  PORT "sdram_dqm[0]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_dqm[1]" SITE "B3";
IOBUF  PORT "sdram_dqm[1]" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;

LOCATE COMP "sdram_csn" SITE "B12";
IOBUF  PORT "sdram_csn" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_cke" SITE "B4";
IOBUF  PORT "sdram_cke" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_clk" SITE "A3";
IOBUF  PORT "sdram_clk" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_wen" SITE "A13";
IOBUF  PORT "sdram_wen" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_casn" SITE "B13";
IOBUF  PORT "sdram_casn" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;
LOCATE COMP "sdram_rasn" SITE "A12";
IOBUF  PORT "sdram_rasn" IO_TYPE=LVCMOS33 PULLMODE=NONE DRIVE=4;

# SPI Flash
LOCATE COMP "flash_csn" SITE "N8";
IOBUF  PORT "flash_csn" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "flash_clk" SITE "N9";
IOBUF  PORT "flash_clk" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "flash_mosi" SITE "T8";
IOBUF  PORT "flash_mosi" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "flash_miso" SITE "T7";
IOBUF  PORT "flash_miso" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "flash_wpn" SITE "M7";
IOBUF  PORT "flash_wpn" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;
LOCATE COMP "flash_resetn" SITE "N7";
IOBUF  PORT "flash_resetn" IO_TYPE=LVCMOS33 PULLMODE=UP DRIVE=4;

# Testpoints
LOCATE COMP "tp[0]" SITE "C7";
IOBUF  PORT "tp[0]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
LOCATE COMP "tp[1]" SITE "C8";
IOBUF  PORT "tp[1]" IO_TYPE=LVCMOS33 PULLMODE=DOWN;
```

*Part of the LPF file for the Icepi Zero. You'll notice that the signal names here like `clk` and `button[0]` match the port names in our top module*

And then to verify that everything is working properly, you can just use a logic analyzer if you want to see your physical raw waveforms, or make some sort of testing script that'll check the bytes returned, or drive a specific peripheral, etc. For more complicated *analog* designs or better testing, you'll want some more tools like oscilloscopes and such, but we won't get into that. 

All of these steps were done by all 40 people who made designs for the chip and it was super important to me that every design showed real human effort and learning. 

## Multi-project chip architecture

Tiny Tapeout graciously [open-sources the chip multiplexer](https://github.com/TinyTapeout/tt-multiplexer) which is what we've forked for this chip. The multiplexer has the following features:
- The mux grid is 20 muxes * 8 tiles which is 160 tiles
- 6 of those muxes don't have a design mux. 4 of them are for analog designs and 2 are for larger designs to grow into
- So with this in mind, you can have a max of 112 unique designs with some extra space reserved for analog and larger designs
- There's 2 tiles reserved for the factory test and chip ROM (holds permanent data/instructions that persists even when power is turned off)

The Tiny Tapeout multiplexer repository contains [docs](https://github.com/TinyTapeout/tt-multiplexer/blob/main/docs/INFO.md) that goes nicely over how the multiplexer works for SKY130A which mostly applies to GF180MCU. It essentially just has 3 parts though:
- The spine which runs down the entirety of the chip and connects all of the mux units
- The mux units which run horizontally along the chip and connect up the individual designs
- The controller which is used to select the address of the current design in use

![Diagram of the Tiny Tapeout mux](images/Pasted%20image%2020261221114423.webp)

![Pins of the Tiny Tapeout mux controller](images/Pasted%20image%2020261221114519.webp)

- `ena` just enables/disables the entire mux
- `sel_rst_n` resets the address counter back to 0
- `sel_inc` increments the address counter by 1

Our chip has 2 unused tiles because some muxes were left out to make room for the large 4-row designs so they physically cannot have a design. See if you can spot them on the chip :) There's also 7 tiles that I turned into art to thank our sponsor DeepAI and make the chip Hack Club branded for fun! 

To actually add your own chip design, you simply make a PR to the projects/tt_um_* with your hardened tile design and then the chip will re-build itself using a series of workflows to automatically mux the tile in the most optimal location.

And then finally, once your entire chip has its GDS built, you can upload your design to the Wafer.Space platform and it'll run a lengthy final check to make sure everything is okay to be sent to the foundry. It automatically binds the settings to your purchased slot and injects all the assigned info. 

![Screenshot of the build process on platform.wafer.space](images/Pasted%20image%2020261222183352.webp)

*It took me 3 tries to pass the design check, and each check took about 2 hours :D*

And just like that, we've designed our own multi-project chip and sent it off for manufacturing! We're expecting to receive our chips in Q2 of 2027 and are actively designing the devkit for the COB breakout to reduce the costs of the pricey Tiny Tapeout ones. 

## Closing remarks

It's not every day that a teenager gets the opportunity and resources to design and manufacture their own chips. So to be able to make this field more accessible for the younger generation fills up my heart and it's been incredible seeing what people have made. 

This really just is the start though, there's so many optimizations and improvements we can make to this program:
- Support analog designs to allow for more experimental chip designs. 
- Add shared SRAM because lots of people like making CPUs and having individual SRAM macros on larger tiles takes a ridiculous amount of space
- Automate submission process a bit more because it required a lot of manual review from me
- Create more resources especially for beginners to get into chip design

I want to see a world where any teenager who's interested in chip design, can design their own chip limited only by their own imagination, get it manufactured and receive testing equipment to gain extremely high level engineering skills and also have a creative outlet to make whatever their heart desires. 

If you'd like to sponsor our next tapeout, send me an email at kaipereira@hackclub.com and we'll make it happen :D 

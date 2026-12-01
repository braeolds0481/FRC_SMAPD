# Firmware

The repository root is the STM32CubeIDE project `FRC_SMAPD`, based on the [`FRC_SMAPD.ioc`](../FRC_SMAPD.ioc) configuration. Generated firmware lives in the root firmware source directories so that the project and its CubeMX configuration remain together. This directory contains firmware development instructions.

## Target and tools

- Board: NUCLEO-H753ZI (MB1364), STM32H753ZIT6, Cortex-M7.
- STM32CubeMX: 6.19.0 (database DB.6.0.190).
- STM32CubeH7 firmware package: V1.13.1.
- STM32CubeIDE: 2.3.0, GNU Tools for STM32 14.3.rel1.
- Internal HSI clock at 64 MHz, HAL SysTick timebase, and Ethernet over RMII to the onboard LAN8742 PHY.

This firmware provides a Nucleo Ethernet bench test. Acquisition, calibration, and telemetry are future work. Review pin assignments and power configuration when moving to the custom power distribution board.

## Open and build

1. Open STM32CubeIDE.
2. Select **File > Import > General > Existing Projects into Workspace**.
3. Select the repository root. Import `FRC_SMAPD` with **Copy projects into workspace** unchecked.
4. Select the `Debug` or `Release` build configuration and choose **Project > Build Project**.

Keep the IDE workspace outside this repository. Build products go into ignored `Debug/` and `Release/` directories. On Windows, use a local checkout for generation and builds: CubeMX/CubeIDE project generation failed when run directly against the WSL network path. Alternatively, import the prepared `build/FRC_SMAPD-STM32CubeIDE.zip` using **Select archive file** in the same import dialog; the project will be copied into the Windows IDE workspace.

To debug on hardware, connect a compatible ST-LINK probe and create an STM32 C/C++ Application debug configuration for the selected build. Confirm target power, SWD wiring, reset wiring, and MCU selection before downloading. Hardware flashing and execution are separate from a successful compilation.

## Ping the Nucleo from Windows

1. Connect the ST-LINK USB port to the PC for power and programming. In CubeIDE, build and run the firmware using ST-LINK. If using **Debug**, resume execution.
2. Connect an Ethernet cable from the Nucleo RJ45 jack to the PC Ethernet adapter. Check that the link light comes on.
3. Set the directly connected PC adapter to IPv4 address `192.168.47.10` and mask `255.255.255.0`, with the gateway and DNS blank. If the adapter is already set to that address, use its existing configuration. The Nucleo uses static IPv4 address `192.168.47.20/24`.
4. In PowerShell or Command Prompt, run `ping -n 4 192.168.47.20`. Look for replies **from 192.168.47.20** and zero packet loss. A destination-unreachable message from the PC's own address is a failed test.

If the link light stays off, check the cable and the board's RMII jumper JP6. The Nucleo board manual describes Ethernet configuration and solder bridges in section 7.6.7. [ST board manual](https://www.st.com/resource/en/user_manual/um2407-stm32h7-nucleo144-board-stmicroelectronics.pdf)

LwIP runs from the main loop without an RTOS. The stack polls the PHY and responds to ARP and ICMP echo requests. The test uses a locally administered MAC address and is intended for one Nucleo on a direct Ethernet link.

## Regenerate

1. Open the root `FRC_SMAPD.ioc` in standalone STM32CubeMX 6.19.0.
2. Install STM32CubeH7 V1.13.1 if prompted. Keep the recorded package version for reproducible regeneration.
3. In **Project Manager**, keep project name `FRC_SMAPD`, location at the repository root, toolchain `STM32CubeIDE`, and generation under the root directory.
4. Keep **Copy only the necessary library files** and **Keep User Code when re-generating** enabled, then select **GENERATE CODE**.
5. Review the diff and rebuild both configurations.

Keep `Core/`, `Drivers/`, `LWIP/`, and `Middlewares/` as the build source roots. Preserve the Ethernet DMA sections in both linker scripts. They put the RX and TX descriptors and the receive pool in D2 SRAM. Keep D-cache disabled for this configuration unless the Ethernet DMA cache handling is reviewed.

CubeMX generates `Core/`, `Drivers/`, `LWIP/`, `Middlewares/`, the startup assembly, the base linker scripts, and IDE settings. Place changes inside `USER CODE BEGIN` / `USER CODE END` regions in generated source files. Add substantial application code in separately maintained files and call it from those regions. Review linker or IDE metadata changes after regeneration because those files have no user-code markers.

ST and Arm dependency files retain their upstream license notices. See `Drivers/README.md` for dependency provenance and license locations.

Before integration, specify acquisition units, calibration, telemetry schema, data validity, reset behavior, and fault handling. Add meaningful component tests under [tests/unit](../tests/unit/README.md).

## Validation

On 2026-11-30, both Debug and Release compiled and linked with STM32CubeIDE 2.3.0 and GNU Tools for STM32 14.3.rel1 in a temporary Windows workspace, with zero errors and zero warnings. Both builds placed the Ethernet DMA sections at the expected D2 SRAM addresses.

On 2026-11-30, a temporary RAM build of the Ethernet firmware ran on the NUCLEO-H753ZI while Windows pinged `192.168.47.20` from `192.168.47.10`. All four requests received replies in under 1 ms. A reset or power cycle returns the board to the firmware stored in flash.

CubeMX workflow reference: [ST command-line and project generation documentation](https://dev.st.com/stm32cube-docs/stm32cubemx/6.19.0/en/docs/markup/CubeMX_UserManual/chapters/03_3_installing_and_running_stm32cubemx.html).

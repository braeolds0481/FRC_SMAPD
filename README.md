# FRC_SMAPD

An FRC smart power distribution board designed to provide real-time power diagnostics, helping students better understand electrical systems, troubleshoot issues, and develop their engineering skills.

## STM32CubeIDE project

The repository root contains the `FRC_SMAPD` STM32CubeIDE project for the **STM32H753ZIT6**, generated from [`FRC_SMAPD.ioc`](FRC_SMAPD.ioc). The firmware brings up Ethernet on the NUCLEO-H753ZI for a direct IPv4 ping test.

In STM32CubeIDE, select **File > Import > General > Existing Projects into Workspace**, choose this repository, and import `FRC_SMAPD` without copying it. Select **Project > Build Project** to build.

See [firmware setup and regeneration instructions](firmware/README.md) for tool versions, build configurations, and development guidance.

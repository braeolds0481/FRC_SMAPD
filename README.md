# STM 32 Ethernet with HTTPD included with LWIP

## Goal:

Get ping working on this new project as a baseline in order to later send a website using LWIP's HTTP functionality to a PC.


## Problem & Resolution Attempts:

After following steps in the "Project Creation Process" section, a ping is unsuccessful when uploading this project to the dev board.  Suspecting Braeden might have made further changes outside of cubeMX to get the ping working (he had mentioned SRAM clock configuration), I first checked for code differences between our two projects in `LWiP/Target/ethernetif.c` as well as all files in `Core/Src/`.  No major differences were found other than lines relating to LEDs, or UART (generated as example code from MX).  I then spent a while attemping to find differences in any/all project files between FRC_SMAPD and eth_test_5 using meld (file comparison tool) and looking specifically for HEX differences "0x0..." and lines relating to timers/enables.  I was not able to find custom SRAM related lines of code, but this may be because of my lack of understanding.

## Project Creation Process/Relavant History:

1. Verified functionality of Braeden's first commit of the FRC_SMAPD project (the PING works).
2. (Another commit made when UDP working)
3. Opened the FRC_SMAPD project in cubeMX (Braeden's functional ping commit) and exported the configuration to a PDF (FRC_SMAPD_MX_config_export.pdf)
4. Created a project outside of FRC_SMAPD version control environment (this project, "eth_test_5") in cubeMX, following the exported config in the FRC_SMAPD_MX_config_export.pdf document.  The only difference now being the enabling of HTTP from the LWIP config menu.
> [!NOTE]
> I'm not sure if cubeMX reads new config after we make a custom change in code and re-open the project in cubeMX.  Also not sure if config persists from windows to linux, I noticed small syntax differences in generated code when comparing the project folders eth_test_5 (generated on linux) with FRC_SMAPD (generated on Windows).
5. Added custom linker script changes from FRC_SMAPD's "...FLASH.ld" file to eth_test_5's "...FLASH.ld" file. Specifically these lines:
```
  /* Nucleo Ethernet DMA descriptors and receive buffers in SRAM3 (D2). */
  .eth_rx_descriptors 0x30040000 (NOLOAD) :
  {
    KEEP(*(.RxDescripSection))
  } >RAM_D2

  .eth_tx_descriptors 0x30040100 (NOLOAD) :
  {
    KEEP(*(.TxDescripSection))
  } >RAM_D2

  .eth_rx_pool 0x30040200 (NOLOAD) :
  {
    KEEP(*(.Rx_PoolSection))
  } >RAM_D2

  ASSERT(SIZEOF(.eth_rx_descriptors) <= 0x100, "Ethernet RX descriptors overlap TX descriptors")
  ASSERT(SIZEOF(.eth_tx_descriptors) <= 0x100, "Ethernet TX descriptors overlap RX pool")
```

6. Added the line `MX_LWIP_Process();` to the user code portion of the while loop in `main.c` to enable ping packet reception.
7. Building the project at this point, errors relating to files in `Middlewares/Third_Party/LwIP/src/apps/http` appear.
> [!NOTE]
> At this point, borrowing instructions from the [ControllersTech web server tutorial](https://controllerstech.com/stm32-ethernet-6-http-webserver-simple/) in order to resolve any errors, in order to then verify functionality with a ping test.  The remaining steps are also found under the "Additional Setup" section of the website.
8. Extracted the [HTTPD_SERVER](https://controllerstech.com/wp-content/uploads/2021/10/HTTPD_SERVER.zip) file from [ControllersTech](https://controllerstech.com/stm32-ethernet-6-http-webserver-simple/), copying all files/folders from `HTTPD_SERVER/MAKEFS` into `Middlewares/Third_Party/LwIP/src/apps/http`. Ran the exe to generate fsdata.c.
9. Excluded `Middlewares/Third_Party/LwIP/src/apps/http/fsdata.c` from the project by right clicking in IDE -> Resource Configurations -> Exclude from Build.
10. Uploaded the project to the dev board, followed steps in "Problem & Resolution Attempts" section when ping was unsuccessful.


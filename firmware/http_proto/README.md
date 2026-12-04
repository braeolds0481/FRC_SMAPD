# Stable MCU Web Server

Created 12/6/26 by Evan Schoening  
(AI used in the creation of this project)  

> [!CAUTION]
>**UNOFFICIAL README ---> THIS DOCUMENT AND PROJECT NOT INTENDED FOR OFFICIAL PUBLICATION <---**

## Functionality  

Verified functionality on:  
STM32H753ZIT6  
NUCLEO-H753ZI development board  
(Connected Ethernet cable directly from development board to laptop.)  

STM32 LwIP and FreeRTOS displays a webpage over ethernet.  Yellow LED on NUCLEO illuminated when Ethernet cable is connected, red when no connection.  DHCP is off, static IP used: 192.168.47.20, subnet 24 (255.255.255.0).  

Ensure the device connected to the dev board is configured with IP 192.168.47.xxx, and the subnet matches (255.255.255.0).  

PING commands from laptop work, showing MAC of 00-80-E1-00-00-00 (CubeMX default)  
Enter board IP into a browser to bring up a sample webpage.  
Functionality works after board power cycles and Ethernet disconnections, something that was a struggle with previous MCU web server attempts I created.  

This image shows the website on the left, and various connectivitiy tests on the right (with PowerShell).  
![Image taken of successful connection](./readme_assets/physical_connection.jpg)

## Creation Process  

I used the STM32 [official github repo of examples](https://github.com/STMicroelectronics/STM32CubeH7/), specifically looking at the [NUCLEO-H743ZI LwIP with RTOS example application](https://github.com/STMicroelectronics/STM32CubeH7/tree/master/Projects/NUCLEO-H743ZI/Applications/LwIP/LwIP_HTTP_Server_Netconn_RTOS). NUCLEO-H7**43**ZI is compatable with NUCLEO-H7**53**ZI (53 vs 43, see [this README](https://github.com/STMicroelectronics/STM32CubeH7/blob/master/Projects/NUCLEO-H753ZI/readme.txt)).  

I cloned the repo by running `git clone <REPO URL>`, and `git submodule update --init --recursive` to fix build errors when importing the LwIP example project to CubeIDE.  

Tested an upload and load of the default website, this worked.  However for FRC_SMAPD development, the file structure in this official example was unfeasable.  For example, header files for Middlewares and Drivers were located in higher level folders of the repo, rather than all project files existing in subdirectories of the project, "LwIP_HTTP_Server_Netconn_RTOS".  Therefore, a project created using the most recent CubeMX version was necessary to continue development of the SMAPD web UI prototype.

Because I had already experienced major development hangups attempting to configure LwIP myself, I gave Claude access to the repository subfolder on my computer to help in creation of this modernized project. Again, the goal was to create a STABLE project.  The Claude chat log is included in the PDF located in */readme_assets/*, and details the process. In summary, Claude generated CubeMX GUI config instructions, which I followed, creating a new project.  Then I made small tweaks to the FLASH linker script (see below) and created fsdata.c (contains website code, see below).  AI corrected any last discrepencies, and the project was ready to be uploaded to the board. The upload was successful and connection details are in the "Functionality" section.

### Integrating a custom website
Download and extract [this ZIP file](https://controllerstech.com/wp-content/uploads/2021/10/HTTPD_SERVER.zip), then copy all files/folders inside MAKEFS into */Middlewares/Third_Party/LwIP/src/apps/http*. Paste any web files (rename main page to index.html) into the FS folder, then run the makeFSdata.exe file.

fsdata.c is now created, but a build of the project produces errors relating to fsdata.c (assuming other files don't have errors).  After a build, exclude fsdata.c from the build in CubeIDE by right clicking on fsdata.c --> Resource Configurations --> Exclude from Build.  At this point, a build should return no errors relating to fsdata.c.

### Main change to FLASH linker script
This section must be added to specify the LwIP Tx and Rx descripter poritions of memory:  
```
  .lwip_sec (NOLOAD) : {
    . = ABSOLUTE(0x30000000);
    *(.RxDescripSection) 
    
    . = ABSOLUTE(0x30000080);
    *(.TxDescripSection)
    
    . = ABSOLUTE(0x30000100);
    *(.Rx_PoolSection) 
  } >RAM_D2
```


@echo off
REM 设置 DaVinci Resolve Python API 环境变量
set RESOLVE_SCRIPT_API=C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules
set RESOLVE_SCRIPT_LIB=D:\DaVinciResolve\fusionscript.dll
set PYTHONPATH=%RESOLVE_SCRIPT_API%;%PYTHONPATH%

REM 运行 Python 脚本
python %*

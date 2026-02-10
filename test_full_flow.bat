@echo off
echo ========================================
echo 测试完整流程
echo ========================================
echo.

echo 1. 检查后端状态
curl http://localhost:9000/api/status
echo.
echo.

echo 2. 创建项目（生成脚本）
curl -X POST http://localhost:9000/api/project/create -H "Content-Type: application/json" -d "{\"name\":\"TestFlow\",\"fps\":24,\"resolution\":\"1920x1080\",\"orientation\":\"landscape\"}"
echo.
echo.

echo ========================================
echo 请在 DaVinci Resolve 中执行:
echo Workspace ^> Scripts ^> AutoCut_CreateProject
echo ========================================
echo.

pause

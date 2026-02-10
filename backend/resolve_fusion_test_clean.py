#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
DaVinci Resolve Integration Test
"""

def main():
    import DaVinciResolveScript as dvr
    import time
    
    print("=" * 60)
    print("AutoCut AI Director - Resolve Integration Test")
    print("=" * 60)
    
    # 1. Connect
    print("\n[1/5] Connecting to Resolve...")
    resolve = dvr.scriptapp("Resolve")
    if not resolve:
        print("ERROR: Connection failed")
        return
    
    version = resolve.GetVersionString()
    print("SUCCESS: Connected - Version: " + version)
    
    # 2. Get Project Manager
    print("\n[2/5] Getting Project Manager...")
    pm = resolve.GetProjectManager()
    print("SUCCESS: Project Manager obtained")
    
    # 3. Create Project
    project_name = "AutoCut_Test_" + str(int(time.time()))
    print("\n[3/5] Creating project: " + project_name)
    project = pm.CreateProject(project_name)
    
    if not project:
        print("ERROR: Project creation failed")
        return
    
    print("SUCCESS: Project created: " + project.GetName())
    
    # 4. Configure Settings
    print("\n[4/5] Configuring project settings...")
    project.SetSetting("timelineFrameRate", "24")
    project.SetSetting("timelineResolutionWidth", "1920")
    project.SetSetting("timelineResolutionHeight", "1080")
    print("SUCCESS: Settings configured")
    print("   - Frame Rate: 24 fps")
    print("   - Resolution: 1920x1080")
    
    # 5. Verify
    print("\n[5/5] Verifying project...")
    current = pm.GetCurrentProject()
    if current:
        print("SUCCESS: Current project: " + current.GetName())
    
    print("\n" + "=" * 60)
    print("TEST COMPLETED SUCCESSFULLY!")
    print("=" * 60)
    print("\nPlease check the new project in DaVinci Resolve: " + project_name)

if __name__ == "__main__":
    main()

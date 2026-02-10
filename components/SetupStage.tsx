import React, { useEffect, useState } from 'react';
import { SETUP_STEPS } from '../constants';
import { CheckCircle2, Loader2, Terminal, Settings, Film, ArrowRight, Key, AlertTriangle, Check, FolderInput, HardDrive, Monitor, Smartphone, FolderOpen, UploadCloud, Radio, Signal, Zap, Activity, Play } from 'lucide-react';
import { checkResolveConnection, createProject, importMedia, launchResolve, mockResolveService } from '../services/resolveService';

interface SetupStageProps {
    onComplete: () => void;
    isActive: boolean;
    onApiKeyUpdate: () => void;
}

const SetupStage: React.FC<SetupStageProps> = ({ onComplete, isActive, onApiKeyUpdate }) => {
    const [phase, setPhase] = useState<'config' | 'initializing'>('config');
    const [selectedFps, setSelectedFps] = useState(24);
    const [mediaPath, setMediaPath] = useState('/Volumes/SSD/Footage/Day01');
    const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
    const [resolution, setResolution] = useState<'1080p' | '4k'>('1080p');
    const [currentStep, setCurrentStep] = useState(0);
    const [hasApiKey, setHasApiKey] = useState(!!process.env.API_KEY);

    // OpenClaw State
    const [openClawStatus, setOpenClawStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
    const [openClawIp, setOpenClawIp] = useState('192.168.50.10');
    const [latency, setLatency] = useState<number | null>(null);
    const [resolveConnected, setResolveConnected] = useState(false);
    const [resolveChecking, setResolveChecking] = useState(false);
    const [resolveLaunching, setResolveLaunching] = useState(false);
    const [resolveError, setResolveError] = useState<string | null>(null);
    const [useMockServices, setUseMockServices] = useState(false); // 默认尝试真实连接

    // Script execution tracking
    interface PendingScript {
        name: string;
        path: string;
        type: 'project' | 'import' | 'timeline';
        resultFile: string;
        status: 'pending' | 'executing' | 'completed' | 'failed';
    }
    const [pendingScripts, setPendingScripts] = useState<PendingScript[]>([]);
    const [scriptInstructions, setScriptInstructions] = useState<string | null>(null);

    useEffect(() => {
        checkApiKey();
        checkResolveStatus();
    }, []);

    const checkResolveStatus = async () => {
        setResolveChecking(true);
        setResolveError(null);

        try {
            // 总是尝试真实连接
            const status = await checkResolveConnection();
            setResolveConnected(status.connected);

            if (status.connected) {
                console.log('✅ DaVinci Resolve 已连接:', status.version);
                setUseMockServices(false); // 使用真实模式

                // 恢复未执行的脚本状态
                if (status.pendingScripts && status.pendingScripts.length > 0) {
                    console.log('🔄 恢复未执行的脚本:', status.pendingScripts);
                    const restoredScripts: PendingScript[] = status.pendingScripts.map(name => {
                        let type: PendingScript['type'] = 'project';
                        let resultFile = 'unknown.json';

                        if (name.includes('CreateProject')) {
                            type = 'project';
                            resultFile = 'create_project.json';
                        } else if (name.includes('ImportMedia')) {
                            type = 'import';
                            resultFile = 'import_media.json';
                        } else if (name.includes('CreateTimeline')) {
                            type = 'timeline';
                            resultFile = 'create_timeline.json';
                        }

                        return {
                            name,
                            path: '', // 路径未知但不影响显示
                            type,
                            resultFile,
                            status: 'pending'
                        };
                    });

                    setPendingScripts(restoredScripts);
                    setScriptInstructions('检测到未完成的脚本,请在 Resolve 中执行');
                }
            } else {
                console.warn('⚠️ Resolve 未连接');
                setUseMockServices(true); // 切换到 Mock 模式
            }
        } catch (error) {
            console.warn('⚠️ Resolve 未连接，将使用 Mock 服务');
            setResolveConnected(false);
            setResolveError((error as Error).message);
            setUseMockServices(true); // 自动切换到 Mock 模式
        } finally {
            setResolveChecking(false);
        }
    };

    const handleLaunchResolve = async () => {
        setResolveLaunching(true);
        setResolveError(null);

        try {
            console.log('🚀 正在启动 DaVinci Resolve...');
            const result = await launchResolve();

            if (result.success) {
                if (result.alreadyRunning) {
                    console.log('✅ DaVinci Resolve 已经在运行');
                } else {
                    console.log('✅ DaVinci Resolve 启动成功');
                }

                // 等待几秒后检查连接
                setTimeout(() => {
                    checkResolveStatus();
                }, 2000);
            }
        } catch (error) {
            console.error('❌ 启动失败:', error);
            setResolveError((error as Error).message);
        } finally {
            setResolveLaunching(false);
        }
    };

    const checkApiKey = async () => {
        // Check both env var and platform specific state
        const keyExists = !!process.env.API_KEY || (typeof window !== 'undefined' && await (window as any).aistudio?.hasSelectedApiKey());
        setHasApiKey(!!keyExists);
        if (keyExists) {
            onApiKeyUpdate();
        }
    };

    const handleConfigureApiKey = async () => {
        if ((window as any).aistudio) {
            try {
                await (window as any).aistudio.openSelectKey();
                // Re-check after selection
                await checkApiKey();
            } catch (e) {
                console.error("API Key selection failed", e);
            }
        } else {
            // Fallback message for local dev or environments without the injector
            alert("未检测到 AI Studio 环境。请确保在环境中配置了 API_KEY。");
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const fileName = e.target.files[0].name;
            setMediaPath(`/Local/Volumes/Import/${fileName}`);
        }
    };

    const handleConnectOpenClaw = () => {
        setOpenClawStatus('connecting');
        // Simulate network handshake
        setTimeout(() => {
            setOpenClawStatus('connected');
            setLatency(12); // Mock 12ms latency
        }, 1500);
    };

    // Derived steps with dynamic config
    const dynamicSteps = SETUP_STEPS.map(step => {
        if (step.includes('时间线帧率')) {
            const resLabel = resolution === '4k' ? 'UHD' : 'HD';
            const oriLabel = orientation === 'landscape' ? '16:9' : '9:16';
            return `配置时间线: ${resLabel} ${oriLabel} @ ${selectedFps}fps...`;
        }
        if (step.includes('导入素材')) return `正在扫描素材: ${mediaPath}...`;
        return step;
    });

    // Inject OpenClaw connection step if connected
    if (openClawStatus === 'connected' && !dynamicSteps.some(s => s.includes('OpenClaw'))) {
        dynamicSteps.splice(1, 0, "OpenClaw 远程指挥链路握手成功...");
    }

    useEffect(() => {
        // Only auto-progress if we are in the initializing phase and active
        if (isActive && phase === 'initializing') {
            if (currentStep < dynamicSteps.length) {
                const timer = setTimeout(() => {
                    setCurrentStep(prev => prev + 1);
                }, 800); // Simulate processing time per step
                return () => clearTimeout(timer);
            } else if (currentStep === dynamicSteps.length) {
                const timer = setTimeout(onComplete, 500);
                return () => clearTimeout(timer);
            }
        }
    }, [isActive, phase, currentStep, onComplete, dynamicSteps.length]);

    // Poll for script execution results
    useEffect(() => {
        if (pendingScripts.length === 0 || useMockServices) return;

        const pollInterval = setInterval(async () => {
            for (const script of pendingScripts) {
                if (script.status !== 'pending') continue;

                try {
                    const response = await fetch(
                        `http://localhost:9000/api/script/result/${script.resultFile}`,
                        { method: 'GET' }
                    );

                    if (response.ok) {
                        const result = await response.json();
                        if (result.success) {
                            console.log(`✅ Script ${script.name} executed successfully`);
                            setPendingScripts(prev =>
                                prev.map(s =>
                                    s.resultFile === script.resultFile
                                        ? { ...s, status: 'completed' as const }
                                        : s
                                )
                            );
                        } else {
                            console.error(`❌ Script ${script.name} failed:`, result.error);
                            setPendingScripts(prev =>
                                prev.map(s =>
                                    s.resultFile === script.resultFile
                                        ? { ...s, status: 'failed' as const }
                                        : s
                                )
                            );
                        }
                    }
                } catch (error) {
                    // Still waiting for script execution
                }
            }
        }, 2000); // Poll every 2 seconds

        return () => clearInterval(pollInterval);
    }, [pendingScripts, useMockServices]);

    const handleStart = async () => {
        // 检查是否需要启动 Resolve
        const needsLaunch = !resolveConnected && !useMockServices;

        if (needsLaunch) {
            console.log('🚀 Resolve 未连接，尝试自动启动...');
            setResolveLaunching(true);

            try {
                const result = await launchResolve();

                if (result.success) {
                    console.log('✅ DaVinci Resolve 启动成功，等待连接...');

                    // 等待 Resolve 启动并连接
                    await new Promise(resolve => setTimeout(resolve, 12000)); // 等待 12 秒

                    // 检查连接
                    try {
                        const status = await checkResolveConnection();
                        if (status.connected) {
                            console.log('✅ 已连接到 DaVinci Resolve');
                            setResolveConnected(true);
                            setUseMockServices(false);
                        } else {
                            console.warn('⚠️ Resolve 已启动但未连接，使用 Mock 模式');
                            setUseMockServices(true);
                        }
                    } catch (error) {
                        console.warn('⚠️ 连接检查失败，使用 Mock 模式');
                        setUseMockServices(true);
                    }
                }
            } catch (error) {
                console.error('❌ 启动失败，使用 Mock 模式:', error);
                setUseMockServices(true);
            } finally {
                setResolveLaunching(false);
            }
        }

        // 开始初始化流程
        setPhase('initializing');

        // 实际创建 Resolve 项目并导入素材
        if (resolveConnected && !useMockServices) {
            try {
                console.log('📝 正在创建 DaVinci Resolve 项目...');
                const projectResponse = await createProject({
                    name: `AutoCut_${Date.now()}`,
                    fps: selectedFps,
                    resolution: resolution === '4k' ? '3840x2160' : '1920x1080',
                    orientation,
                });
                console.log('✅ 项目响应:', projectResponse);

                // 检查是否是直接 API 模式 (完全自动化)
                if (projectResponse.mode === 'direct' && projectResponse.success) {
                    console.log('✅ 项目已自动创建 (直接 API 模式)');

                    // 直接导入素材
                    console.log('📂 正在导入素材...');
                    const importResponse = await importMedia(mediaPath);
                    console.log('✅ 素材响应:', importResponse);

                    if (importResponse.mode === 'direct' && importResponse.success) {
                        console.log(`✅ 成功导入 ${importResponse.count} 个素材 (直接 API 模式)`);
                    }

                } else if (projectResponse.scriptName && projectResponse.resultFile) {
                    // 桥接模式 - 需要手动执行脚本
                    console.log('⚠️ 使用桥接模式 - 需要手动执行脚本');

                    setPendingScripts(prev => [...prev, {
                        name: projectResponse.scriptName,
                        path: projectResponse.scriptPath || '',
                        type: 'project',
                        resultFile: projectResponse.resultFile,
                        status: 'pending'
                    }]);
                    setScriptInstructions(projectResponse.message || '请在 DaVinci Resolve 中执行脚本');

                    // Import media (桥接模式)
                    console.log('📂 正在创建导入素材脚本...');
                    const importResponse = await importMedia(mediaPath);
                    console.log('✅ 导入脚本已创建:', importResponse);

                    // Track the media import script
                    if (importResponse.scriptName && importResponse.resultFile) {
                        setPendingScripts(prev => [...prev, {
                            name: importResponse.scriptName,
                            path: importResponse.scriptPath || '',
                            type: 'import',
                            resultFile: importResponse.resultFile,
                            status: 'pending'
                        }]);
                    }
                }

            } catch (error) {
                console.error('❌ 操作失败:', error);
                setResolveError((error as Error).message);
            }
        } else {
            console.log('💡 使用 Mock 模式运行');
        }
    };

    if (phase === 'config') {
        return (
            <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto w-full">
                <div className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-8 shadow-xl">
                    <div className="flex items-center gap-3 mb-6 border-b border-zinc-800 pb-4">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Settings className="w-6 h-6 text-blue-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">工程设置 (Project Setup)</h2>
                            <p className="text-xs text-zinc-500">DaVinci Resolve 工程初始化配置</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* DaVinci Resolve 连接状态 */}
                        <div className="bg-zinc-950 p-4 rounded border border-zinc-800">
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                                    <Film className="w-4 h-4 text-blue-400" /> DaVinci Resolve
                                </label>
                                {resolveChecking || resolveLaunching ? (
                                    <span className="text-xs text-blue-500 flex items-center gap-1 font-mono">
                                        <Loader2 className="w-3 h-3 animate-spin" /> {resolveLaunching ? '启动中...' : '检测中...'}
                                    </span>
                                ) : resolveConnected ? (
                                    <span className="text-xs text-emerald-500 flex items-center gap-1 font-mono">
                                        <Check className="w-3 h-3" /> 已连接
                                    </span>
                                ) : (
                                    <span className="text-xs text-amber-500 flex items-center gap-1 font-mono">
                                        <AlertTriangle className="w-3 h-3" /> 未连接
                                    </span>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={checkResolveStatus}
                                    disabled={resolveChecking || resolveLaunching}
                                    className={`flex-1 py-2 rounded text-xs font-mono border transition-colors flex items-center justify-center gap-2
                                    ${resolveConnected
                                            ? 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                                            : 'bg-blue-600/10 border-blue-500/50 text-blue-400 hover:bg-blue-600/20'
                                        } ${(resolveChecking || resolveLaunching) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {resolveChecking ? '检测中...' : resolveConnected ? '重新检测' : '检测 Resolve'}
                                </button>
                                {!resolveConnected && (
                                    <button
                                        onClick={handleLaunchResolve}
                                        disabled={resolveChecking || resolveLaunching}
                                        className={`flex-1 py-2 rounded text-xs font-mono border transition-colors flex items-center justify-center gap-2
                                        bg-emerald-600/10 border-emerald-500/50 text-emerald-400 hover:bg-emerald-600/20
                                        ${(resolveChecking || resolveLaunching) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <Play className="w-3 h-3" />
                                        {resolveLaunching ? '启动中...' : '启动 Resolve'}
                                    </button>
                                )}
                            </div>
                            {resolveError && (
                                <div className="mt-2 text-[10px] text-amber-500 bg-amber-950/20 p-2 rounded border border-amber-900/30">
                                    {resolveError}
                                </div>
                            )}
                            {!resolveConnected && !resolveChecking && !resolveLaunching && (
                                <div className="mt-2 text-[10px] text-zinc-500">
                                    未检测到 Resolve，将使用模拟模式。
                                    <br />
                                    点击"启动 Resolve"自动启动，或手动启动后点击"检测 Resolve"。
                                </div>
                            )}
                        </div>

                        {/* Script Execution Instructions */}
                        {pendingScripts.length > 0 && (
                            <div className="bg-amber-950/20 border border-amber-900/50 rounded p-4">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-amber-400 mb-2">
                                            需要在 DaVinci Resolve 中执行脚本
                                        </h4>
                                        <ol className="text-xs text-amber-200/80 space-y-1 mb-3 list-decimal list-inside">
                                            {pendingScripts.filter(s => s.status === 'pending').map((script, idx) => (
                                                <li key={idx} className="font-mono">
                                                    Workspace → Scripts → {script.name}
                                                    {script.status === 'completed' && (
                                                        <span className="ml-2 text-emerald-500">✓</span>
                                                    )}
                                                    {script.status === 'failed' && (
                                                        <span className="ml-2 text-red-500">✗</span>
                                                    )}
                                                </li>
                                            ))}
                                        </ol>
                                        <p className="text-[10px] text-amber-500/60">
                                            执行脚本后,系统将自动检测并继续
                                        </p>
                                        {pendingScripts.some(s => s.status === 'completed') && (
                                            <div className="mt-2 text-xs text-emerald-500 flex items-center gap-1">
                                                <Check className="w-3 h-3" />
                                                已检测到 {pendingScripts.filter(s => s.status === 'completed').length} 个脚本执行完成
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* API Key Configuration Section */}
                        <div className="bg-zinc-950 p-4 rounded border border-zinc-800">
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                                    <Key className="w-4 h-4 text-purple-400" /> Gemini API Key
                                </label>
                                {hasApiKey ? (
                                    <span className="text-xs text-emerald-500 flex items-center gap-1 font-mono">
                                        <Check className="w-3 h-3" /> 已连接
                                    </span>
                                ) : (
                                    <span className="text-xs text-amber-500 flex items-center gap-1 font-mono">
                                        <AlertTriangle className="w-3 h-3" /> 未检测到
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={handleConfigureApiKey}
                                className={`w-full py-2 rounded text-xs font-mono border transition-colors flex items-center justify-center gap-2
                                ${hasApiKey
                                        ? 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                                        : 'bg-purple-600/10 border-purple-500/50 text-purple-400 hover:bg-purple-600/20'
                                    }`}
                            >
                                {hasApiKey ? "更改 API Key" : "配置 Gemini API Key"}
                            </button>
                        </div>

                        <div className="h-px bg-zinc-800"></div>

                        {/* OpenClaw Remote Command Section */}
                        <div className="bg-zinc-950/50 border border-zinc-800 rounded overflow-hidden">
                            <div className="bg-zinc-950 px-3 py-2 border-b border-zinc-800 flex justify-between items-center">
                                <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                                    <Radio className="w-4 h-4 text-orange-500" /> OpenClaw 远程指挥
                                </label>
                                {openClawStatus === 'connected' && (
                                    <span className="text-[10px] font-mono text-emerald-500 flex items-center gap-1">
                                        <Activity className="w-3 h-3" /> {latency}ms
                                    </span>
                                )}
                            </div>
                            <div className="p-3">
                                <div className="flex gap-2 mb-2">
                                    <div className="flex-1 bg-black border border-zinc-700 rounded px-3 py-2 text-xs text-zinc-400 font-mono flex items-center gap-2">
                                        <Signal className="w-3 h-3 shrink-0 text-zinc-600" />
                                        <input
                                            type="text"
                                            value={openClawIp}
                                            onChange={(e) => setOpenClawIp(e.target.value)}
                                            className="bg-transparent border-none outline-none w-full text-zinc-300"
                                            disabled={openClawStatus === 'connected'}
                                        />
                                    </div>
                                    <button
                                        onClick={handleConnectOpenClaw}
                                        disabled={openClawStatus !== 'disconnected'}
                                        className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-2
                                        ${openClawStatus === 'connected'
                                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/50'
                                                : openClawStatus === 'connecting'
                                                    ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/50'
                                                    : 'bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-900/20'
                                            }`}
                                    >
                                        {openClawStatus === 'connected' ? (
                                            <>ONLINE <Zap className="w-3 h-3 fill-current" /></>
                                        ) : openClawStatus === 'connecting' ? (
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                            "CONNECT"
                                        )}
                                    </button>
                                </div>
                                <p className="text-[10px] text-zinc-600">
                                    {openClawStatus === 'connected'
                                        ? "已建立与 Resolve Studio 渲染节点的安全指挥链路。"
                                        : "连接到远程 OpenClaw 节点以启用分布式执行。"}
                                </p>
                            </div>
                        </div>

                        {/* Media Path Input */}
                        <div>
                            <label className="text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                                <FolderInput className="w-4 h-4" /> 素材来源 (Media Source)
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-400 font-mono flex items-center gap-2 focus-within:border-blue-500/50 transition-colors">
                                    <HardDrive className="w-4 h-4 shrink-0 text-zinc-500" />
                                    <input
                                        type="text"
                                        value={mediaPath}
                                        onChange={(e) => setMediaPath(e.target.value)}
                                        className="bg-transparent border-none outline-none w-full text-zinc-300 placeholder-zinc-700"
                                        placeholder="/Path/to/footage"
                                    />
                                </div>

                                <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 rounded flex items-center justify-center gap-2 transition-colors group">
                                    <FolderOpen className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="text-xs font-medium">浏览</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                        {...({ webkitdirectory: "", directory: "" } as any)}
                                    />
                                </label>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <p className="text-[10px] text-zinc-500">
                                    支持本地路径或 NAS 挂载路径。
                                </p>
                                <button className="flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-400 transition-colors">
                                    <UploadCloud className="w-3 h-3" />
                                    连接远程存储
                                </button>
                            </div>
                        </div>

                        {/* Timeline Configuration Section */}
                        <div>
                            <label className="text-sm font-medium text-zinc-300 mb-3 flex items-center gap-2">
                                <Film className="w-4 h-4" /> 时间线设置 (Timeline Settings)
                            </label>

                            <div className="space-y-3">
                                {/* Format & Resolution Row */}
                                <div className="grid grid-cols-2 gap-3">
                                    {/* Orientation */}
                                    <div className="bg-zinc-950 p-2.5 rounded border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 font-bold tracking-wider mb-2 block">画幅比例</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setOrientation('landscape')}
                                                className={`flex-1 py-2 rounded text-xs flex flex-col items-center gap-1 transition-colors border ${orientation === 'landscape'
                                                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'
                                                    }`}
                                            >
                                                <Monitor className="w-3 h-3" />
                                                16:9
                                            </button>
                                            <button
                                                onClick={() => setOrientation('portrait')}
                                                className={`flex-1 py-2 rounded text-xs flex flex-col items-center gap-1 transition-colors border ${orientation === 'portrait'
                                                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'
                                                    }`}
                                            >
                                                <Smartphone className="w-3 h-3" />
                                                9:16
                                            </button>
                                        </div>
                                    </div>

                                    {/* Resolution */}
                                    <div className="bg-zinc-950 p-2.5 rounded border border-zinc-800">
                                        <span className="text-[10px] uppercase text-zinc-500 font-bold tracking-wider mb-2 block">分辨率</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setResolution('1080p')}
                                                className={`flex-1 py-2 rounded text-xs font-mono transition-colors border ${resolution === '1080p'
                                                    ? 'bg-purple-600/20 border-purple-500 text-purple-400'
                                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'
                                                    }`}
                                            >
                                                HD
                                            </button>
                                            <button
                                                onClick={() => setResolution('4k')}
                                                className={`flex-1 py-2 rounded text-xs font-mono transition-colors border ${resolution === '4k'
                                                    ? 'bg-purple-600/20 border-purple-500 text-purple-400'
                                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'
                                                    }`}
                                            >
                                                4K
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* FPS Row */}
                                <div className="bg-zinc-950 p-2.5 rounded border border-zinc-800">
                                    <span className="text-[10px] uppercase text-zinc-500 font-bold tracking-wider mb-2 block">目标帧率</span>
                                    <div className="grid grid-cols-4 gap-2">
                                        {[24, 25, 30, 60].map(fps => (
                                            <button
                                                key={fps}
                                                onClick={() => setSelectedFps(fps)}
                                                className={`py-1.5 rounded border text-xs font-mono transition-all ${selectedFps === fps
                                                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'
                                                    }`}
                                            >
                                                {fps}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleStart}
                            disabled={resolveLaunching}
                            className={`w-full py-3 bg-white hover:bg-zinc-200 text-black rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors mt-2 ${resolveLaunching ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {resolveLaunching ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    正在启动 DaVinci Resolve...
                                </>
                            ) : (
                                <>
                                    开始初始化 <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                        {!resolveConnected && !useMockServices && (
                            <p className="text-[10px] text-center text-zinc-500 mt-2">
                                💡 点击后将自动启动 DaVinci Resolve 并创建项目
                            </p>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto w-full">
            <div className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-4">
                    <Terminal className="w-5 h-5 text-zinc-500" />
                    <h2 className="text-lg font-semibold text-white">系统初始化 (System Init)</h2>
                </div>

                <div className="space-y-4">
                    {dynamicSteps.map((step, index) => {
                        const isCompleted = currentStep > index;
                        const isCurrent = currentStep === index;

                        return (
                            <div key={index} className="flex items-center gap-3">
                                <div className="w-5 flex justify-center">
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                    ) : isCurrent ? (
                                        <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-zinc-800" />
                                    )}
                                </div>
                                <span className={`text-sm font-mono ${isCompleted ? 'text-zinc-400' :
                                    isCurrent ? 'text-blue-400 font-medium' :
                                        'text-zinc-600'
                                    }`}>
                                    {step}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SetupStage;
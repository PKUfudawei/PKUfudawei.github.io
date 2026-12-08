import snapshot from '../../data/dashboards.json';
export const data = snapshot;
export const date = (value?: string | null) => value ? new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value)) : '待公布';
export const safeURL = (value?: string) => value?.startsWith('https://') ? value : undefined;
export const boards = [ ['artificial_analysis', 'Artificial Analysis'], ['arena', 'Arena'], ['livebench', 'LiveBench'] ] as const;

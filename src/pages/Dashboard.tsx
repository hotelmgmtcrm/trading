// import { useState, useEffect, useMemo } from 'react';
// import type { ElementType } from 'react';
// import { 
//   ComposedChart, 
//   Area, 
//   Bar, 
//   Line, 
//   XAxis, 
//   YAxis, 
//   Tooltip, 
//   ResponsiveContainer, 
//   CartesianGrid,
//   Cell,
//   ReferenceLine 
// } from 'recharts';
// import { 
//   ArrowUpRight, 
//   ArrowDownRight, 
//   Activity, 
//   BarChart2, 
//   LayoutGrid, 
//   TrendingUp, 
//   Calendar,
//   Filter,
//   Search,
//   Maximize2
// } from 'lucide-react';
// import { useMarketSocket } from '../hooks/useMarketSocket';

// // Types
// interface Stock {
//   id: string;
//   symbol: string;
//   company_name: string;
//   sector_id: number;
//   market_cap: number;
//   latestPrice?: {
//     close: number;
//     change_percent?: number;
//   };
// }

// interface Sector {
//   id: number;
//   name: string;
// }

// interface StatCardProps {
//   icon: ElementType;
//   label: string;
//   value: string;
//   change: string;
//   positive?: boolean;
// }

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// const StatCard = ({ icon: Icon, label, value, change, positive = true }: StatCardProps) => (
//   <div className="stat-card glass fade-in">
//     <div className="stat-header">
//       <div className="stat-icon-box">
//         <Icon size={20} color="var(--accent-primary)" />
//       </div>
//       <span className="stat-label">{label}</span>
//     </div>
//     <div className="stat-body">
//       <h3 className="stat-value">{value}</h3>
//       <div className={`stat-change ${positive ? 'pos' : 'neg'}`}>
//         {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
//         <span>{change}</span>
//       </div>
//     </div>
//   </div>
// );

// const Dashboard = () => {
//   const [sectors, setSectors] = useState<Sector[]>([]);
//   const [selectedSector, setSelectedSector] = useState<number | 'all'>('all');
//   const [range, setRange] = useState('1m');
//   const [chartData, setChartData] = useState<any[]>([]);
//   const [stocks, setStocks] = useState<Stock[]>([]);
//   const [selectedStock, setSelectedStock] = useState<string>('RELIANCE'); // Default for demo
//   const [customRange, setCustomRange] = useState({ from: '', to: '' });
//   const [showCustomPicker, setShowCustomPicker] = useState(false);

//   const { prices, subscribe } = useMarketSocket([]);

//   // Fetch Sectors
//   useEffect(() => {
//     fetch(`${API_URL}/sectors`)
//       .then(res => res.json())
//       .then(data => setSectors(Array.isArray(data) ? data : []))
//       .catch(() => setSectors([]));
//   }, []);

//   // Fetch Stocks based on sector
//   useEffect(() => {
//     const url = selectedSector === 'all' 
//       ? `${API_URL}/analytics/filter?limit=20`
//       : `${API_URL}/analytics/filter?sectorId=${selectedSector}&limit=20`;

//     fetch(url)
//       .then(res => res.json())
//       .then(data => {
//         const stockList = data.data || [];
//         setStocks(stockList);
//         if (stockList.length > 0) {
//           const symbols = stockList.map((s: Stock) => s.symbol);
//           // Only subscribe if we have a stable socket connection
//           subscribe(symbols);

//           // Auto-select first stock if current selected is not in list
//           if (!stockList.find((s: Stock) => s.symbol === selectedStock)) {
//             setSelectedStock(stockList[0].symbol);
//           }
//         }
//       })
//       .catch((err) => {
//         console.error('Failed to fetch stocks:', err);
//         setStocks([]);
//       });
//     // Removed 'subscribe' from dependency array to break the loop
//     // subscribe is now stable due to useCallback in useMarketSocket
//   }, [selectedSector]);

//   const [isAdvanced, setIsAdvanced] = useState(false);
//   const [chartType, setChartType] = useState<'area' | 'candle'>('area');

//   // Fetch Chart Data
//   useEffect(() => {
//     let url = `${API_URL}/analytics/chart/${selectedStock}?range=${range}`;
//     if (range === 'custom' && customRange.from) {
//       url += `&from=${customRange.from}&to=${customRange.to}`;
//     }

//     fetch(url)
//       .then(res => res.json())
//       .then(data => {
//         if (Array.isArray(data)) {
//           const formatted = data.map((d: any) => ({
//             name: d.x,
//             price: d.y[3], // close price
//             volume: d.volume || 0,
//             high: d.y[1],
//             low: d.y[2],
//             open: d.y[0]
//           }));

//           // Simple EMA calculation for "Advanced" view
//           if (formatted.length > 10) {
//             const calculateEMA = (p: number) => {
//               const k = 2 / (p + 1);
//               let ema = formatted[0].price;
//               return formatted.map((d: any) => {
//                 ema = d.price * k + ema * (1 - k);
//                 return ema;
//               });
//             };
//             const ema50 = calculateEMA(50);
//             const ema200 = calculateEMA(200);
//             formatted.forEach((d: any, i: number) => {
//               d.ema50 = ema50[i];
//               d.ema200 = ema200[i];
//             });
//           }

//           setChartData(formatted);
//         } else {
//           setChartData([]);
//         }
//       })
//       .catch(() => setChartData([]));
//   }, [selectedStock, range, customRange]);

//   const stats = useMemo(() => {
//     const live = prices[selectedStock];
//     const stockBase = stocks.find(s => s.symbol === selectedStock);

//     const activePrice = live ? live.price : stockBase?.latestPrice?.close || 0;
//     const changePercent = live ? live.changePercent : stockBase?.latestPrice?.change_percent || 0;

//     return {
//       price: activePrice ? `₹${activePrice.toLocaleString()}` : '₹0.00',
//       change: `${changePercent > 0 ? '+' : ''}${changePercent}%`,
//       isPos: changePercent >= 0
//     };
//   }, [prices, selectedStock, stocks]);

//   const timeRanges = [
//     { label: '3D', value: '3d' },
//     { label: '7D', value: '7d' },
//     { label: '15D', value: '15d' },
//     { label: '1M', value: '1m' },
//     { label: '3M', value: '3m' },
//     { label: '6M', value: '6m' },
//     { label: '1Y', value: '1y' },
//     { label: '3Y', value: '3y' },
//     { label: '5Y', value: '5y' },
//   ];

//   const [searchTerm, setSearchTerm] = useState('');

//   const filteredStocks = useMemo(() => {
//     return stocks.filter(s => 
//       s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       s.company_name.toLowerCase().includes(searchTerm.toLowerCase())
//     );
//   }, [stocks, searchTerm]);

//   return (
//     <div className="dashboard-container">
//       {/* Top Header with Filters */}
//       <div className="dashboard-header fade-in">
//         <div className="title-group">
//           <h1>Market Analysis</h1>
//           <p>Real-time sector-wise insights and historical performance</p>
//         </div>

//         <div className="filter-group">
//           <div className="search-box glass">
//             <Search size={18} />
//             <input 
//               type="text" 
//               placeholder="Search symbol..." 
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//           </div>
//           <div className="select-wrapper glass">
//             <LayoutGrid size={16} />
//             <select 
//               value={selectedSector} 
//               onChange={(e) => setSelectedSector(e.target.value === 'all' ? 'all' : Number(e.target.value))}
//             >
//               <option value="all">All Sectors</option>
//               {sectors.map(s => (
//                 <option key={s.id} value={s.id}>{s.name}</option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="dashboard-grid">
//         <StatCard icon={TrendingUp} label={selectedStock} value={stats.price} change={stats.change} positive={stats.isPos} />
//         <StatCard icon={Activity} label="Streaming Feed" value="Active" change="Ticks @ 8086" />
//         <StatCard icon={BarChart2} label="Selected Sector" value={selectedSector === 'all' ? 'Market' : sectors.find(s => s.id === selectedSector)?.name || '...'} change="Live Feed" />
//       </div>

//       <div className="main-content-row">
//         {/* Main Chart Section */}
//         <div className="chart-section glass fade-in" style={{ animationDelay: '0.1s' }}>
//           <div className="chart-header-row">
//             <div className="stock-info">
//               <h3>{selectedStock} Performance</h3>
//               <div className="live-badge"><span></span> LIVE</div>
//             </div>
//             <div className="chart-actions">
//               <div className="type-toggle glass">
//                 <button 
//                   className={chartType === 'area' ? 'active' : ''} 
//                   onClick={() => setChartType('area')}
//                 >
//                   Area
//                 </button>
//                 <button 
//                   className={chartType === 'candle' ? 'active' : ''} 
//                   onClick={() => setChartType('candle')}
//                 >
//                   Candle
//                 </button>
//               </div>
//               <button 
//                 className={`adv-toggle ${isAdvanced ? 'active' : ''}`}
//                 onClick={() => setIsAdvanced(!isAdvanced)}
//               >
//                 <Maximize2 size={14} />
//                 <span>{isAdvanced ? 'Simple View' : 'Advance Chart'}</span>
//               </button>
//               <div className="time-filters">
//                 {timeRanges.map(t => (
//                   <button 
//                     key={t.value} 
//                     className={range === t.value ? 'active' : ''} 
//                     onClick={() => {setRange(t.value); setShowCustomPicker(false);}}
//                   >
//                     {t.label}
//                   </button>
//                 ))}
//                 <button 
//                   className={range === 'custom' ? 'active' : ''} 
//                   onClick={() => setShowCustomPicker(!showCustomPicker)}
//                 >
//                   <Calendar size={14} style={{ marginRight: 4 }} />
//                   Custom
//                 </button>
//               </div>
//             </div>
//           </div>

//           {showCustomPicker && (
//             <div className="custom-date-picker glass slide-down">
//               <div className="dp-group">
//                 <label>From</label>
//                 <input type="date" onChange={(e) => setCustomRange(prev => ({ ...prev, from: e.target.value }))} />
//               </div>
//               <div className="dp-group">
//                 <label>To</label>
//                 <input type="date" onChange={(e) => setCustomRange(prev => ({ ...prev, to: e.target.value }))} />
//               </div>
//               <button className="apply-btn" onClick={() => setRange('custom')}>Apply Filter</button>
//             </div>
//           )}

//           <div className="chart-wrapper">
//             <ResponsiveContainer width="100%" height={400}>
//               <ComposedChart data={chartData}>
//                 <defs>
//                   <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
//                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
//                   </linearGradient>
//                 </defs>
//                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
//                 <XAxis 
//                   dataKey="name" 
//                   stroke="#64748b" 
//                   fontSize={10} 
//                   tickLine={false} 
//                   axisLine={false}
//                   tickFormatter={(val) => val?.split('T')[0] || val} 
//                 />
//                 <YAxis 
//                   yAxisId="price"
//                   stroke="#64748b" 
//                   fontSize={10} 
//                   tickLine={false} 
//                   axisLine={false} 
//                   domain={['auto', 'auto']}
//                   orientation="right"
//                   tickFormatter={(val) => `₹${val}`}
//                 />
//                 <YAxis 
//                   yAxisId="volume"
//                   hide={true}
//                   domain={[0, (dataMax: number) => dataMax * 5]}
//                 />
//                 <Tooltip 
//                   content={({ active, payload }) => {
//                     if (active && payload && payload.length) {
//                       const data = payload[0].payload;
//                       return (
//                         <div className="custom-tooltip glass">
//                           <p className="date">{data.name}</p>
//                           <div className="ohlc-grid">
//                             <span>O: <b>{data.open?.toFixed(2)}</b></span>
//                             <span>H: <b>{data.high?.toFixed(2)}</b></span>
//                             <span>L: <b>{data.low?.toFixed(2)}</b></span>
//                             <span>C: <b>{data.price?.toFixed(2)}</b></span>
//                           </div>
//                           <p className="vol">Vol: {data.volume?.toLocaleString()}</p>
//                           {isAdvanced && data.ema50 && (
//                             <div className="indicators">
//                               <span style={{color: '#f97316'}}>EMA50: {data.ema50.toFixed(2)}</span>
//                               <span style={{color: '#8b5cf6'}}>EMA200: {data.ema200.toFixed(2)}</span>
//                             </div>
//                           )}
//                         </div>
//                       );
//                     }
//                     return null;
//                   }}
//                 />
//                 <ReferenceLine 
//                   yAxisId="price" 
//                   y={chartData[chartData.length - 1]?.price} 
//                   stroke="var(--accent-primary)" 
//                   strokeDasharray="3 3" 
//                   label={{ position: 'right', value: `₹${chartData[chartData.length - 1]?.price.toFixed(2)}`, fill: 'var(--accent-primary)', fontSize: 10, fontWeight: 'bold' }} 
//                 />

//                 {chartType === 'area' ? (
//                   <Area 
//                     yAxisId="price"
//                     type="monotone" 
//                     dataKey="price" 
//                     stroke="#3b82f6" 
//                     strokeWidth={2} 
//                     fillOpacity={1} 
//                     fill="url(#colorPrice)" 
//                   />
//                 ) : (
//                   // Simple Candlestick using Bar with custom shapes can be complex, 
//                   // for now let's use a Line for High/Low and colored Bars for Open/Close
//                   <>
//                     <Bar 
//                       yAxisId="price"
//                       dataKey={(d) => [d.low, d.high]}
//                       strokeWidth={1}
//                       fill="none"
//                       stroke="#64748b"
//                     />
//                     <Bar 
//                       yAxisId="price"
//                       dataKey={(d) => [d.open, d.price]}
//                       radius={0}
//                     >
//                       {chartData.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.price >= entry.open ? '#22c55e' : '#ef4444'} />
//                       ))}
//                     </Bar>
//                   </>
//                 )}

//                 <Bar 
//                   yAxisId="volume"
//                   dataKey="volume" 
//                   radius={[2, 2, 0, 0]}
//                   barSize={6}
//                 >
//                   {chartData.map((entry, index) => (
//                     <Cell 
//                       key={`vol-cell-${index}`} 
//                       fill={entry.price >= entry.open ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'} 
//                     />
//                   ))}
//                 </Bar>
//                 {isAdvanced && (
//                   <>
//                     <Line 
//                       yAxisId="price"
//                       type="monotone" 
//                       dataKey="ema50" 
//                       stroke="#f97316" 
//                       strokeWidth={1.5} 
//                       dot={false}
//                     />
//                     <Line 
//                       yAxisId="price"
//                       type="monotone" 
//                       dataKey="ema200" 
//                       stroke="#8b5cf6" 
//                       strokeWidth={1.5} 
//                       dot={false}
//                     />
//                   </>
//                 )}
//               </ComposedChart>
//             </ResponsiveContainer>
//           </div>
//         </div>

//         {/* Sector Table / Stock List */}
//         <div className="stocks-list-section glass fade-in" style={{ animationDelay: '0.2s' }}>
//           <div className="section-header">
//             <h3>Top Stocks in Sector</h3>
//             <button className="icon-btn"><Filter size={16} /></button>
//           </div>
//           <div className="stock-table">
//             <div className="table-header">
//               <span>Symbol</span>
//               <span>Price</span>
//               <span>Change</span>
//             </div>
//             <div className="table-body">
//               {filteredStocks.map(stock => {
//                 const live = prices[stock.symbol];
//                 const displayPrice = live ? live.price : stock.latestPrice?.close;
//                 const displayChange = live ? live.changePercent : stock.latestPrice?.change_percent;

//                 return (
//                   <div 
//                     key={stock.id} 
//                     className={`table-row ${selectedStock === stock.symbol ? 'active' : ''}`}
//                     onClick={() => setSelectedStock(stock.symbol)}
//                   >
//                     <div className="symbol-cell">
//                       <p className="sym">{stock.symbol}</p>
//                       <p className="name">{stock.company_name}</p>
//                     </div>
//                     <div className="price-cell">
//                       {displayPrice ? `₹${displayPrice.toLocaleString()}` : '-'}
//                     </div>
//                     <div className={`change-cell ${(displayChange ?? 0) >= 0 ? 'pos' : 'neg'}`}>
//                       {displayChange !== undefined ? `${displayChange > 0 ? '+' : ''}${displayChange}%` : '-'}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <style>{`
//         .dashboard-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 32px;
//         }

//         .title-group h1 {
//           font-size: 2.2rem;
//           font-weight: 800;
//           letter-spacing: -0.5px;
//           background: linear-gradient(135deg, #fff 30%, #3b82f6 100%);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           margin-bottom: 6px;
//         }

//         .title-group p {
//           color: var(--text-secondary);
//           font-size: 0.95rem;
//           opacity: 0.8;
//         }

//         .filter-group {
//           display: flex;
//           gap: 12px;
//         }

//         .search-box, .select-wrapper {
//           display: flex;
//           align-items: center;
//           padding: 8px 16px;
//           gap: 12px;
//           border-radius: 12px;
//         }

//         .search-box input {
//           background: transparent;
//           border: none;
//           color: white;
//           font-size: 0.9rem;
//           outline: none;
//           width: 200px;
//         }

//         .select-wrapper select {
//           background: transparent;
//           border: none;
//           color: white;
//           font-size: 0.9rem;
//           outline: none;
//           cursor: pointer;
//         }

//         .select-wrapper select option {
//           background-color: #ffffff;
//           color: #000000;
//           font-weight: 500;
//           padding: 8px;
//         }

//         .dashboard-grid {
//           display: grid;
//           grid-template-columns: repeat(3, 1fr);
//           gap: 20px;
//           margin-bottom: 32px;
//         }

//         .stat-card { padding: 24px; border-radius: 20px; }
//         .stat-value { font-size: 1.75rem; margin-top: 4px; }

//         .main-content-row {
//           display: grid;
//           grid-template-columns: 2.2fr 1fr;
//           gap: 24px;
//         }

//         .chart-section { padding: 24px; border-radius: 24px; }

//         .chart-header-row {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 24px;
//         }

//         .live-badge {
//           display: flex;
//           align-items: center;
//           gap: 6px;
//           font-size: 0.7rem;
//           font-weight: 800;
//           color: var(--accent-danger);
//           margin-top: 4px;
//         }

//         .live-badge span {
//           width: 6px;
//           height: 6px;
//           background: var(--accent-danger);
//           border-radius: 50%;
//           box-shadow: 0 0 10px var(--accent-danger);
//           animation: pulse 1.5s infinite;
//         }

//         @keyframes pulse {
//           0% { opacity: 1; transform: scale(1); }
//           50% { opacity: 0.4; transform: scale(1.2); }
//           100% { opacity: 1; transform: scale(1); }
//         }

//         .time-filters {
//           display: flex;
//           gap: 6px;
//           background: rgba(0,0,0,0.2);
//           padding: 4px;
//           border-radius: 12px;
//         }

//         .time-filters button {
//           padding: 6px 12px;
//           font-size: 0.75rem;
//           font-weight: 700;
//           color: var(--text-secondary);
//           border-radius: 8px;
//           transition: all 0.2s;
//         }

//         .time-filters button.active {
//           background: var(--bg-tertiary);
//           color: white;
//           box-shadow: 0 4px 12px rgba(0,0,0,0.2);
//         }

//         .custom-date-picker {
//           display: flex;
//           gap: 16px;
//           padding: 16px;
//           border-radius: 12px;
//           margin-bottom: 20px;
//           align-items: flex-end;
//           background: rgba(59, 130, 246, 0.05);
//         }

//         .dp-group { display: flex; flex-direction: column; gap: 4px; }
//         .dp-group label { font-size: 0.7rem; color: var(--text-secondary); font-weight: 600; }
//         .dp-group input { 
//           background: var(--bg-primary); 
//           border: 1px solid var(--glass-border); 
//           color: white; 
//           padding: 6px 12px; 
//           border-radius: 8px; 
//           outline: none;
//         }

//         .apply-btn {
//           background: var(--accent-primary);
//           color: white;
//           padding: 8px 16px;
//           border-radius: 8px;
//           font-weight: 700;
//           font-size: 0.8rem;
//         }

//         .chart-actions {
//           display: flex;
//           align-items: center;
//           gap: 16px;
//         }

//         .type-toggle {
//           display: flex;
//           padding: 3px;
//           border-radius: 10px;
//           background: rgba(0,0,0,0.3);
//         }

//         .type-toggle button {
//           padding: 4px 12px;
//           font-size: 0.7rem;
//           font-weight: 700;
//           color: var(--text-secondary);
//           border-radius: 7px;
//           transition: all 0.2s;
//         }

//         .type-toggle button.active {
//           background: var(--bg-tertiary);
//           color: white;
//         }

//         .adv-toggle {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           background: rgba(59, 130, 246, 0.1);
//           border: 1px solid rgba(59, 130, 246, 0.2);
//           color: var(--accent-primary);
//           padding: 6px 14px;
//           border-radius: 10px;
//           font-size: 0.75rem;
//           font-weight: 700;
//           transition: all 0.2s;
//         }

//         .adv-toggle:hover {
//           background: rgba(59, 130, 246, 0.2);
//         }

//         .adv-toggle.active {
//           background: var(--accent-primary);
//           color: white;
//           border-color: var(--accent-primary);
//         }

//         .custom-tooltip {
//           padding: 12px 16px;
//           border-radius: 12px;
//           min-width: 180px;
//           box-shadow: 0 10px 25px rgba(0,0,0,0.5);
//         }

//         .custom-tooltip .date {
//           font-size: 0.75rem;
//           color: var(--text-secondary);
//           margin-bottom: 8px;
//           font-weight: 600;
//         }

//         .ohlc-grid {
//           display: grid;
//           grid-template-columns: repeat(2, 1fr);
//           gap: 4px 12px;
//           margin-bottom: 8px;
//         }

//         .ohlc-grid span {
//           font-size: 0.75rem;
//           color: rgba(255,255,255,0.7);
//         }

//         .ohlc-grid b { color: white; margin-left: 2px; }

//         .custom-tooltip .vol {
//           font-size: 0.7rem;
//           color: var(--text-secondary);
//           padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.05);
//         }

//         .indicators {
//           display: flex;
//           flex-direction: column;
//           gap: 2px;
//           margin-top: 6px;
//           padding-top: 6px;
//           border-top: 1px solid rgba(255,255,255,0.05);
//         }

//         .indicators span { font-size: 0.65rem; font-weight: 700; }
//           font-size: 0.8rem;
//         }

//         .stocks-list-section { padding: 24px; border-radius: 24px; }
//         .section-header { display: flex; justify-content: space-between; margin-bottom: 20px; }

//         .stock-table { display: flex; flex-direction: column; }
//         .table-header { 
//           display: grid; 
//           grid-template-columns: 2fr 1fr 1fr; 
//           font-size: 0.75rem; 
//           color: var(--text-secondary); 
//           font-weight: 700;
//           padding-bottom: 12px;
//           border-bottom: 1px solid var(--glass-border);
//         }

//         .table-row {
//           display: grid;
//           grid-template-columns: 2fr 1fr 1fr;
//           padding: 16px 0;
//           border-bottom: 1px solid var(--glass-border);
//           cursor: pointer;
//           transition: all 0.2s;
//         }

//         .table-row:hover { background: rgba(255,255,255,0.02); padding-left: 8px; }
//         .table-row.active { border-left: 3px solid var(--accent-primary); padding-left: 12px; background: rgba(59, 130, 246, 0.05); }

//         .symbol-cell .sym { font-weight: 700; font-size: 0.95rem; }
//         .symbol-cell .name { font-size: 0.7rem; color: var(--text-secondary); }

//         .price-cell { font-weight: 700; display: flex; align-items: center; }
//         .change-cell { font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; }
//         .change-cell.pos { color: var(--accent-success); }
//         .change-cell.neg { color: var(--accent-danger); }

//         .icon-btn { 
//           width: 32px; 
//           height: 32px; 
//           display: flex; 
//           align-items: center; 
//           justify-content: center; 
//           border-radius: 8px; 
//           background: rgba(255,255,255,0.05);
//           color: var(--text-secondary);
//         }
//       `}</style>
//     </div>
//   );
// };

// export default Dashboard;


import { useState, useEffect, useMemo, useRef } from 'react';
import type { ElementType } from 'react';
import {
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  ReferenceLine
} from 'recharts';
import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  BarChart2,
  LayoutGrid,
  TrendingUp,
  Calendar,
  Filter,
  Search,
  Maximize2,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useMarketSocket } from '../hooks/useMarketSocket';

// Types
interface Stock {
  id: string;
  symbol: string;
  company_name: string;
  sector_id: number;
  market_cap: number;
  latestPrice?: {
    close: number;
    change_percent?: number;
  };
}

interface Sector {
  id: number;
  name: string;
}

interface StatCardProps {
  icon: ElementType;
  label: string;
  value: string;
  change: string;
  positive?: boolean;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const StatCard = ({ icon: Icon, label, value, change, positive = true }: StatCardProps) => (
  <div className="stat-card-modern">
    <div className="stat-card-glow"></div>
    <div className="stat-header-modern">
      <div className="stat-icon-modern">
        <Icon size={18} />
      </div>
      <span className="stat-label-modern">{label}</span>
    </div>
    <div className="stat-body-modern">
      <h3 className="stat-value-modern">{value}</h3>
      <div className={`stat-change-modern ${positive ? 'up' : 'down'}`}>
        {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        <span>{change}</span>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [selectedSector, setSelectedSector] = useState<number | 'all'>('all');
  const [range, setRange] = useState('1m');
  const [chartData, setChartData] = useState<any[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<string>('RELIANCE');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const { prices, subscribe } = useMarketSocket([]);
  const chipsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API_URL}/sectors`, {
      headers: { 'ngrok-skip-browser-warning': '1' }
    })
      .then(res => res.json())
      .then(data => setSectors(Array.isArray(data) ? data : []))
      .catch(() => setSectors([]));
  }, []);

  useEffect(() => {
    const url = selectedSector === 'all'
      ? `${API_URL}/analytics/filter?limit=20`
      : `${API_URL}/analytics/filter?sectorId=${selectedSector}&limit=20`;

    fetch(url, {
      headers: { 'ngrok-skip-browser-warning': '1' }
    })
      .then(res => res.json())
      .then(data => {
        const stockList = data.data || [];
        setStocks(stockList);
        if (stockList.length > 0) {
          const symbols = stockList.map((s: Stock) => s.symbol);
          subscribe(symbols);

          if (!stockList.find((s: Stock) => s.symbol === selectedStock)) {
            setSelectedStock(stockList[0].symbol);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to fetch stocks:', err);
        setStocks([]);
      });
  }, [selectedSector]);

  const [isAdvanced, setIsAdvanced] = useState(false);
  const [chartType, setChartType] = useState<'area' | 'candle'>('area');

  useEffect(() => {
    let url = `${API_URL}/analytics/chart/${selectedStock}?range=${range}`;
    if (range === 'custom' && customRange.from) {
      url += `&from=${customRange.from}&to=${customRange.to}`;
    }

    fetch(url, {
      headers: { 'ngrok-skip-browser-warning': '1' }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const formatted = data.map((d: any) => ({
            name: d.x,
            price: d.y[3],
            volume: d.volume || 0,
            high: d.y[1],
            low: d.y[2],
            open: d.y[0]
          }));

          if (formatted.length > 10) {
            const calculateEMA = (p: number) => {
              const k = 2 / (p + 1);
              let ema = formatted[0].price;
              return formatted.map((d: any) => {
                ema = d.price * k + ema * (1 - k);
                return ema;
              });
            };
            const ema50 = calculateEMA(50);
            const ema200 = calculateEMA(200);
            formatted.forEach((d: any, i: number) => {
              d.ema50 = ema50[i];
              d.ema200 = ema200[i];
            });
          }

          setChartData(formatted);
        } else {
          setChartData([]);
        }
      })
      .catch(() => setChartData([]));
  }, [selectedStock, range, customRange]);

  const stats = useMemo(() => {
    const live = prices[selectedStock];
    const stockBase = stocks.find(s => s.symbol === selectedStock);

    const activePrice = live ? live.price : stockBase?.latestPrice?.close || 0;
    const changePercent = live ? live.changePercent : stockBase?.latestPrice?.change_percent || 0;

    return {
      price: activePrice ? `₹${activePrice.toLocaleString()}` : '₹0.00',
      change: `${changePercent > 0 ? '+' : ''}${changePercent}%`,
      isPos: changePercent >= 0
    };
  }, [prices, selectedStock, stocks]);

  const timeRanges = [
    { label: '3D', value: '3d' },
    { label: '7D', value: '7d' },
    { label: '15D', value: '15d' },
    { label: '1M', value: '1m' },
    { label: '3M', value: '3m' },
    { label: '6M', value: '6m' },
    { label: '1Y', value: '1y' },
    { label: '3Y', value: '3y' },
    { label: '5Y', value: '5y' },
  ];

  const [searchTerm, setSearchTerm] = useState('');

  const filteredStocks = useMemo(() => {
    return stocks.filter(s =>
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [stocks, searchTerm]);

  const scrollLeft = () => {
    if (chipsContainerRef.current) {
      chipsContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (chipsContainerRef.current) {
      chipsContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <div className={`dashboard-modern ${isDarkTheme ? 'dark-theme' : 'light-theme'}`}>
      {/* Top Navigation Bar */}
      <div className="top-nav-modern">
        <div className="logo-modern">
          <div className="logo-icon">
            <TrendingUp size={22} />
          </div>
          <span className="logo-text">Trade<span>Hub</span></span>
        </div>
        <div className="nav-links-modern">
          <button className="nav-link active">Dashboard</button>
          <button className="nav-link">Markets</button>
          <button className="nav-link">Portfolio</button>
          <button className="nav-link">Watchlist</button>
        </div>
        <div className="user-area">
          <button className="theme-toggle" onClick={() => setIsDarkTheme(!isDarkTheme)}>
            {isDarkTheme ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="search-modern">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="user-avatar">
            <span>RS</span>
          </div>
        </div>
      </div>

      {/* Header Section */}
      <div className="header-modern">
        <div className="header-content">
          <div className="title-modern">
            <h1>Market Analysis</h1>
            <p>Real-time sector-wise insights & performance</p>
          </div>
        </div>
      </div>

      {/* Sector Chips with Scroll Buttons */}
      <div className="sector-chips-wrapper">
        <button className="scroll-btn left" onClick={scrollLeft}>
          <ChevronLeft size={20} />
        </button>
        <div className="sector-chips-container" ref={chipsContainerRef}>
          <button
            className={`sector-chip ${selectedSector === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSector('all')}
          >
            All Sectors
          </button>
          {sectors.map(s => (
            <button
              key={s.id}
              className={`sector-chip ${selectedSector === s.id ? 'active' : ''}`}
              onClick={() => setSelectedSector(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <button className="scroll-btn right" onClick={scrollRight}>
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Main Two Column Layout */}
      <div className="main-two-column-layout">
        {/* LEFT SECTION: Stats Cards + Graph */}
        <div className="left-section">
          {/* Stats Cards */}
          <div className="stats-grid-wrapper">
            <div className="stats-modern-grid">
              <StatCard icon={TrendingUp} label={selectedStock} value={stats.price} change={stats.change} positive={stats.isPos} />
              <div className="stat-card-modern">
                <div className="stat-card-glow"></div>
                <div className="stat-header-modern">
                  <div className="stat-icon-modern">
                    <Activity size={18} />
                  </div>
                  <span className="stat-label-modern">Market Status</span>
                </div>
                <div className="stat-body-modern">
                  <h3 className="stat-value-modern">Active</h3>
                  <div className="live-tag">
                    <span className="live-dot"></span>
                    <span>Ticks @ 8086</span>
                  </div>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-glow"></div>
                <div className="stat-header-modern">
                  <div className="stat-icon-modern">
                    <BarChart2 size={18} />
                  </div>
                  <span className="stat-label-modern">Sector</span>
                </div>
                <div className="stat-body-modern">
                  <h3 className="stat-value-modern">{selectedSector === 'all' ? 'Market' : sectors.find(s => s.id === selectedSector)?.name || '...'}</h3>
                  <div className="live-tag">
                    <span>Live Feed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Card */}
          <div className="chart-modern-card">
            <div className="chart-card-header">
              <div className="stock-info-modern">
                <div>
                  <h2>{selectedStock}</h2>
                  <div className="price-info">
                    <span className="current-price">{stats.price}</span>
                    <span className={`price-change ${stats.isPos ? 'up' : 'down'}`}>
                      {stats.isPos ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {stats.change}
                    </span>
                  </div>
                </div>
                <div className="live-badge-modern">
                  <span className="live-dot-large"></span>
                  <span>LIVE</span>
                </div>
              </div>
              <div className="chart-controls-modern">
                <div className="toggle-group">
                  <button
                    className={chartType === 'area' ? 'active' : ''}
                    onClick={() => setChartType('area')}
                  >
                    Area
                  </button>
                  <button
                    className={chartType === 'candle' ? 'active' : ''}
                    onClick={() => setChartType('candle')}
                  >
                    Candle
                  </button>
                </div>
                <button
                  className={`adv-btn ${isAdvanced ? 'active' : ''}`}
                  onClick={() => setIsAdvanced(!isAdvanced)}
                >
                  <Maximize2 size={14} />
                  <span>{isAdvanced ? 'Simple' : 'Advanced'}</span>
                </button>
              </div>
            </div>

            <div className="time-filters-modern">
              {timeRanges.map(t => (
                <button
                  key={t.value}
                  className={range === t.value ? 'active' : ''}
                  onClick={() => { setRange(t.value); setShowCustomPicker(false); }}
                >
                  {t.label}
                </button>
              ))}
              <button
                className={range === 'custom' ? 'active' : ''}
                onClick={() => setShowCustomPicker(!showCustomPicker)}
              >
                <Calendar size={12} />
                Custom
              </button>
            </div>

            {showCustomPicker && (
              <div className="custom-picker-modern">
                <div className="picker-group">
                  <label>From</label>
                  <input type="date" onChange={(e) => setCustomRange(prev => ({ ...prev, from: e.target.value }))} />
                </div>
                <div className="picker-group">
                  <label>To</label>
                  <input type="date" onChange={(e) => setCustomRange(prev => ({ ...prev, to: e.target.value }))} />
                </div>
                <button className="apply-btn-modern" onClick={() => setRange('custom')}>Apply</button>
              </div>
            )}

            <div className="chart-modern">
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => val?.split('T')[0] || val}
                  />
                  <YAxis
                    yAxisId="price"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    domain={['auto', 'auto']}
                    orientation="right"
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <YAxis
                    yAxisId="volume"
                    hide={true}
                    domain={[0, (dataMax: number) => dataMax * 5]}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="custom-tooltip">
                            <p className="date">{data.name}</p>
                            <div className="ohlc-grid">
                              <span>O: <b>{data.open?.toFixed(2)}</b></span>
                              <span>H: <b>{data.high?.toFixed(2)}</b></span>
                              <span>L: <b>{data.low?.toFixed(2)}</b></span>
                              <span>C: <b>{data.price?.toFixed(2)}</b></span>
                            </div>
                            <p className="vol">Vol: {data.volume?.toLocaleString()}</p>
                            {isAdvanced && data.ema50 && (
                              <div className="indicators">
                                <span style={{ color: '#f97316' }}>EMA50: {data.ema50.toFixed(2)}</span>
                                <span style={{ color: '#8b5cf6' }}>EMA200: {data.ema200.toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine
                    yAxisId="price"
                    y={chartData[chartData.length - 1]?.price}
                    stroke="#3b82f6"
                    strokeDasharray="3 3"
                    label={{ position: 'right', value: `₹${chartData[chartData.length - 1]?.price.toFixed(2)}`, fill: '#3b82f6', fontSize: 10, fontWeight: 'bold' }}
                  />

                  {chartType === 'area' ? (
                    <Area
                      yAxisId="price"
                      type="monotone"
                      dataKey="price"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorPrice)"
                    />
                  ) : (
                    <>
                      <Bar
                        yAxisId="price"
                        dataKey={(d) => [d.low, d.high]}
                        strokeWidth={1}
                        fill="none"
                        stroke="#64748b"
                      />
                      <Bar
                        yAxisId="price"
                        dataKey={(d) => [d.open, d.price]}
                        radius={0}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.price >= entry.open ? '#22c55e' : '#ef4444'} />
                        ))}
                      </Bar>
                    </>
                  )}

                  <Bar
                    yAxisId="volume"
                    dataKey="volume"
                    radius={[2, 2, 0, 0]}
                    barSize={6}
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`vol-cell-${index}`}
                        fill={entry.price >= entry.open ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}
                      />
                    ))}
                  </Bar>
                  {isAdvanced && (
                    <>
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="ema50"
                        stroke="#f97316"
                        strokeWidth={1.5}
                        dot={false}
                      />
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="ema200"
                        stroke="#8b5cf6"
                        strokeWidth={1.5}
                        dot={false}
                      />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION: Top Stocks - Same height as chart section only */}
        <div className="right-section">
          <div className="stocks-modern-card">
            <div className="stocks-card-header">
              <div>
                <h3>Top Stocks</h3>
                <p className="stocks-subtitle">in selected sector</p>
              </div>
              <button className="filter-modern">
                <Filter size={14} />
              </button>
            </div>

            <div className="stocks-list-modern">
              <div className="stocks-header">
                <span>Stock</span>
                <span>Price</span>
                <span>Change</span>
              </div>
              <div className="stocks-body">
                {filteredStocks.map(stock => {
                  const live = prices[stock.symbol];
                  const displayPrice = live ? live.price : stock.latestPrice?.close;
                  const displayChange = live ? live.changePercent : stock.latestPrice?.change_percent;

                  return (
                    <div
                      key={stock.id}
                      className={`stock-row-modern ${selectedStock === stock.symbol ? 'active' : ''}`}
                      onClick={() => setSelectedStock(stock.symbol)}
                    >
                      <div className="stock-info-modern-cell">
                        <div className="stock-symbol">{stock.symbol}</div>
                        <div className="stock-name">{stock.company_name}</div>
                      </div>
                      <div className="stock-price-modern">
                        {displayPrice ? `₹${displayPrice.toLocaleString()}` : '-'}
                      </div>
                      <div className={`stock-change-modern ${(displayChange ?? 0) >= 0 ? 'pos' : 'neg'}`}>
                        {(displayChange ?? 0) >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        <span>{displayChange !== undefined ? `${Math.abs(displayChange)}%` : '-'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        /* Light Theme (Default) */
        .dashboard-modern.light-theme {
          background: linear-gradient(135deg, #f5f7fa 0%, #eef2f7 100%);
        }

        .light-theme .top-nav-modern {
          background: rgba(255, 255, 255, 0.95);
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        }

        .light-theme .logo-text,
        .light-theme .stock-info-modern h2,
        .light-theme .current-price,
        .light-theme .stat-value-modern,
        .light-theme .stocks-card-header h3,
        .light-theme .stock-symbol {
          color: #1e293b;
        }

        .light-theme .stat-card-modern,
        .light-theme .chart-modern-card,
        .light-theme .stocks-modern-card {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .light-theme .sector-chip {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(0, 0, 0, 0.1);
          color: #1e293b;
        }

        .light-theme .stat-label-modern,
        .light-theme .stocks-subtitle,
        .light-theme .stock-name,
        .light-theme .stocks-header span {
          color: #64748b;
        }

        .light-theme .search-modern,
        .light-theme .scroll-btn {
          background: rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .light-theme .search-modern input {
          color: #1e293b;
        }

        .light-theme .custom-tooltip {
          background: white;
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .light-theme .scroll-btn {
          color: #64748b;
        }

        .light-theme .scroll-btn:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        /* Dark Theme */
        .dashboard-modern.dark-theme {
          background: linear-gradient(135deg, #0a0e27 0%, #0f1629 100%);
        }

        .dark-theme .top-nav-modern {
          background: rgba(10, 14, 39, 0.95);
          border-bottom: 1px solid rgba(59, 130, 246, 0.1);
        }

        .dark-theme .logo-text,
        .dark-theme .stock-info-modern h2,
        .dark-theme .current-price,
        .dark-theme .stat-value-modern,
        .dark-theme .stocks-card-header h3,
        .dark-theme .stock-symbol {
          color: white;
        }

        .dark-theme .stat-card-modern,
        .dark-theme .chart-modern-card,
        .dark-theme .stocks-modern-card {
          background: rgba(15, 22, 41, 0.7);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .dark-theme .sector-chip {
          background: rgba(15, 22, 41, 0.7);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #ffffff;
        }

        .dark-theme .stat-label-modern,
        .dark-theme .stocks-subtitle,
        .dark-theme .stock-name,
        .dark-theme .stocks-header span {
          color: #94a3b8;
        }

        .dark-theme .search-modern,
        .dark-theme .scroll-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .dark-theme .search-modern input {
          color: white;
        }

        .dark-theme .custom-tooltip {
          background: #1a1f3a;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .dark-theme .scroll-btn {
          color: #94a3b8;
        }

        .dark-theme .scroll-btn:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        /* Top Navigation */
        .top-nav-modern {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 32px;
          backdrop-filter: blur(20px);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .logo-modern {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .logo-text {
          font-size: 1.4rem;
          font-weight: 800;
        }

        .logo-text span {
          color: #3b82f6;
        }

        .nav-links-modern {
          display: flex;
          gap: 8px;
          background: rgba(0, 0, 0, 0.05);
          padding: 4px;
          border-radius: 12px;
        }

        .dark-theme .nav-links-modern {
          background: rgba(255, 255, 255, 0.05);
        }

        .nav-link {
          padding: 8px 20px;
          font-size: 0.9rem;
          font-weight: 500;
          color: #64748b;
          border-radius: 8px;
          transition: all 0.2s;
          cursor: pointer;
        }

        .nav-link:hover {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .nav-link.active {
          background: #3b82f6;
          color: white;
        }

        .user-area {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .theme-toggle {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.2s;
        }

        .dark-theme .theme-toggle {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: white;
        }

        .search-modern {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 12px;
        }

        .search-modern input {
          background: transparent;
          border: none;
          outline: none;
          font-size: 0.85rem;
          width: 200px;
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          color: white;
          cursor: pointer;
        }

        /* Header Section */
        .header-modern {
          padding: 32px 32px 0 32px;
          max-width: 1600px;
          margin: 0 auto;
        }

        .title-modern h1 {
          font-size: 2rem;
          font-weight: 800;
          background: linear-gradient(135deg, #3b82f6 30%, #2563eb 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }

        .title-modern p {
          color: #64748b;
          font-size: 0.9rem;
        }

        /* Sector Chips with Scroll Buttons */
        .sector-chips-wrapper {
          max-width: 1600px;
          margin: 20px auto 0;
          padding: 0 32px;
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
        }

        .scroll-btn {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .sector-chips-container {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          scroll-behavior: smooth;
          flex: 1;
          padding: 4px 0;
        }

        /* Hide scrollbar */
        .sector-chips-container::-webkit-scrollbar {
          display: none;
        }
        
        .sector-chips-container {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .sector-chip {
          padding: 8px 20px;
          border-radius: 100px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .sector-chip:hover {
          background: #3b82f6;
          color: white !important;
          border-color: #3b82f6;
        }

        .sector-chip.active {
          background: #3b82f6;
          color: white !important;
          border-color: #3b82f6;
        }

        /* Main Two Column Layout */
        .main-two-column-layout {
          max-width: 1600px;
          margin: 0 auto;
          padding: 24px 32px 32px 32px;
          display: grid;
          grid-template-columns: 2.2fr 1fr;
          gap: 24px;
          align-items: start;
        }

        /* LEFT SECTION */
        .left-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Stats Grid */
        .stats-grid-wrapper {
          width: 100%;
        }

        .stats-modern-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .stat-card-modern {
          position: relative;
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 24px;
          transition: all 0.3s;
          overflow: hidden;
        }

        .stat-card-modern:hover {
          transform: translateY(-4px);
        }

        .stat-card-glow {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, #3b82f6, transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .stat-card-modern:hover .stat-card-glow {
          opacity: 1;
        }

        .stat-header-modern {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .stat-icon-modern {
          width: 40px;
          height: 40px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3b82f6;
        }

        .stat-label-modern {
          font-size: 0.85rem;
          font-weight: 500;
        }

        .stat-body-modern {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }

        .stat-value-modern {
          font-size: 1.8rem;
          font-weight: 800;
        }

        .stat-change-modern {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .stat-change-modern.up {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }

        .stat-change-modern.down {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .live-tag {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.7rem;
          color: #22c55e;
        }

        .live-dot {
          width: 6px;
          height: 6px;
          background: #22c55e;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.2); }
        }

        /* Chart Card */
        .chart-modern-card {
          backdrop-filter: blur(10px);
          border-radius: 24px;
          padding: 24px;
        }

        .chart-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .stock-info-modern h2 {
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .price-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .current-price {
          font-size: 1.3rem;
          font-weight: 700;
        }

        .price-change {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .price-change.up {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }

        .price-change.down {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .live-badge-modern {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(239, 68, 68, 0.1);
          border-radius: 100px;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .live-dot-large {
          width: 8px;
          height: 8px;
          background: #ef4444;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        .live-badge-modern span:last-child {
          font-size: 0.7rem;
          font-weight: 700;
          color: #ef4444;
        }

        .chart-controls-modern {
          display: flex;
          gap: 12px;
        }

        .toggle-group {
          display: flex;
          background: rgba(0, 0, 0, 0.05);
          padding: 4px;
          border-radius: 10px;
        }

        .dark-theme .toggle-group {
          background: rgba(0, 0, 0, 0.3);
        }

        .toggle-group button {
          padding: 6px 16px;
          font-size: 0.75rem;
          font-weight: 700;
          color: #64748b;
          border-radius: 7px;
          transition: all 0.2s;
          cursor: pointer;
        }

        .toggle-group button.active {
          background: #3b82f6;
          color: white;
        }

        .adv-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: 10px;
          color: #3b82f6;
          font-size: 0.75rem;
          font-weight: 700;
          transition: all 0.2s;
          cursor: pointer;
        }

        .adv-btn.active {
          background: #3b82f6;
          color: white;
        }

        .time-filters-modern {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .time-filters-modern button {
          padding: 6px 14px;
          font-size: 0.75rem;
          font-weight: 600;
          background: rgba(0, 0, 0, 0.05);
          border-radius: 8px;
          color: #64748b;
          transition: all 0.2s;
          cursor: pointer;
        }

        .dark-theme .time-filters-modern button {
          background: rgba(0, 0, 0, 0.3);
          color: #94a3b8;
        }

        .time-filters-modern button:hover {
          background: #3b82f6;
          color: white;
        }

        .time-filters-modern button.active {
          background: #3b82f6;
          color: white;
        }

        .custom-picker-modern {
          display: flex;
          gap: 16px;
          padding: 16px;
          background: rgba(0, 0, 0, 0.03);
          border-radius: 12px;
          margin-bottom: 20px;
          align-items: flex-end;
        }

        .dark-theme .custom-picker-modern {
          background: rgba(0, 0, 0, 0.3);
        }

        .picker-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .picker-group label {
          font-size: 0.7rem;
          color: #64748b;
          font-weight: 600;
        }

        .picker-group input {
          background: white;
          border: 1px solid rgba(0, 0, 0, 0.1);
          color: #1e293b;
          padding: 8px 12px;
          border-radius: 8px;
          outline: none;
        }

        .dark-theme .picker-group input {
          background: #0a0e27;
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: white;
        }

        .apply-btn-modern {
          background: #3b82f6;
          color: white;
          padding: 8px 20px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .chart-modern {
          margin-top: 20px;
        }

        /* Custom Tooltip */
        .custom-tooltip {
          border-radius: 12px;
          padding: 12px;
          min-width: 180px;
        }

        .custom-tooltip .date {
          font-size: 0.75rem;
          color: #64748b;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .ohlc-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 4px 12px;
          margin-bottom: 8px;
        }

        .ohlc-grid span {
          font-size: 0.75rem;
          color: #64748b;
        }

        .ohlc-grid b {
          color: inherit;
          margin-left: 2px;
        }

        .dark-theme .ohlc-grid b {
          color: white;
        }

        .custom-tooltip .vol {
          font-size: 0.7rem;
          color: #64748b;
          padding-top: 4px;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
        }

        .dark-theme .custom-tooltip .vol {
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .indicators {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
        }

        .dark-theme .indicators {
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .indicators span {
          font-size: 0.65rem;
          font-weight: 700;
        }

        /* RIGHT SECTION - Height exactly as chart card */
        .right-section {
          display: flex;
          flex-direction: column;
          height: fit-content;
        }

        .stocks-modern-card {
          backdrop-filter: blur(10px);
          border-radius: 24px;
          padding: 24px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        /* Make stocks card height match chart card area */
        .chart-modern-card {
          height: auto;
        }
        
        /* Calculate height for stocks card to match chart card */
        .right-section {
          height: calc(100% - 0px);
        }
        
        .stocks-list-modern {
          flex: 1;
          overflow-y: auto;
          min-height: 100%;
          max-height: 500px;
        }

        .stocks-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-shrink: 0;
        }

        .stocks-card-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .stocks-subtitle {
          font-size: 0.7rem;
          margin-top: 4px;
        }

        .filter-modern {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.05);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dark-theme .filter-modern {
          background: rgba(255, 255, 255, 0.05);
          color: #94a3b8;
        }

        .filter-modern:hover {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .stocks-list-modern::-webkit-scrollbar {
          display: none;
        }
        
        .stocks-list-modern {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .stocks-header {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          padding: 12px 0;
          font-size: 0.7rem;
          font-weight: 700;
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          flex-shrink: 0;
        }

        .dark-theme .stocks-header {
          border-bottom: 1px solid rgba(59, 130, 246, 0.2);
        }

        .stocks-body {
          display: flex;
          flex-direction: column;
        }

        .stock-row-modern {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          padding: 14px 0;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
          cursor: pointer;
          transition: all 0.2s;
        }

        .dark-theme .stock-row-modern {
          border-bottom: 1px solid rgba(59, 130, 246, 0.1);
        }

        .stock-row-modern:hover {
          background: rgba(59, 130, 246, 0.05);
          transform: translateX(4px);
        }

        .stock-row-modern.active {
          background: rgba(59, 130, 246, 0.08);
          border-left: 3px solid #3b82f6;
          padding-left: 12px;
        }

        .stock-symbol {
          font-weight: 700;
          font-size: 0.9rem;
        }

        .stock-name {
          font-size: 0.7rem;
          margin-top: 2px;
        }

        .stock-price-modern {
          font-weight: 700;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
        }

        .stock-change-modern {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 700;
          font-size: 0.85rem;
        }

        .stock-change-modern.pos {
          color: #22c55e;
        }

        .stock-change-modern.neg {
          color: #ef4444;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .main-two-column-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .top-nav-modern {
            flex-direction: column;
            gap: 16px;
          }
          
          .stats-modern-grid {
            grid-template-columns: 1fr;
          }
          
          .sector-chips-wrapper {
            padding: 0 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
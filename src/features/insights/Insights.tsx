import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiFile, FiHardDrive, FiBarChart2, FiPercent } from 'react-icons/fi';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// Workaround for recharts type issue
const AnyTooltip = Tooltip as any;
const AnyLegend = Legend as any;
const AnyLine = Line as any;
const AnyPie = Pie as any;

interface FileType {
  key: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

const cardVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

function StatCard({ icon, title, value, subtext }: { icon: React.ReactNode, title: string, value: string, subtext: string }) {
  return (
    <motion.div variants={cardVariant} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex items-center space-x-4">
      <div className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 p-3 rounded-full">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{subtext}</p>
      </div>
    </motion.div>
  );
}

export default function Insights() {
  const { t } = useTranslation(['insights', 'common']);
  const { data, isLoading } = useQuery<FileType[], Error>({
    queryKey: ['files-all'],
    queryFn: () => apiFetch('/files?limit=1000'), // Fetch a large number of files for stats
  });

  const files = data || [];

  if (isLoading) {
    return <div className="flex items-center justify-center h-96">{t('common:loading')}</div>;
  }

  const totalFiles = files?.length || 0;
  const totalSize = files?.reduce((acc: number, file: FileType) => acc + file.sizeBytes, 0) || 0;

  const fileTypes = files?.reduce((acc: Record<string, number>, file: FileType) => {
    const type = file.mimeType.split('/')[0] || 'other';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const fileTypeData = Object.entries(fileTypes || {}).map(([name, value]) => ({ name, value }));

  const uploadsOverTime = files?.reduce((acc: Record<string, number>, file: FileType) => {
    const date = new Date(file.createdAt).toLocaleDateString('en-CA'); // YYYY-MM-DD
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const uploadData = Object.entries(uploadsOverTime || {})
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <motion.div 
      className="p-4 sm:p-6 md:p-8"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
    >
      <motion.h1 variants={cardVariant} className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mb-8">
        {t('title', 'Your Insights')}
      </motion.h1>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      >
        <StatCard icon={<FiFile size={24}/>} title={t('total_files', 'Total Files')} value={totalFiles.toString()} subtext={t('all_time', 'All time')} />
        <StatCard icon={<FiHardDrive size={24}/>} title={t('total_storage', 'Total Storage')} value={formatBytes(totalSize)} subtext={t('usage', 'Usage')} />
        <StatCard icon={<FiBarChart2 size={24}/>} title={t('uploads_today', 'Uploads Today')} value={(uploadsOverTime?.[new Date().toLocaleDateString('en-CA')] || 0).toString()} subtext={t('in_last_24h', 'In last 24h')} />
        <StatCard icon={<FiPercent size={24}/>} title={t('most_common_type', 'Most Common Type')} value={fileTypeData[0]?.name || 'N/A'} subtext={t('by_count', 'By count')} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <motion.div variants={cardVariant} className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">{t('uploads_over_time', 'Uploads Over Time')}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={uploadData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <AnyTooltip 
                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(5px)', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} 
                labelStyle={{ color: '#1f2937', fontWeight: 'bold' }} 
              />
              <AnyLegend />
              <AnyLine type="monotone" dataKey="count" name={t('files_uploaded', 'Files Uploaded')} stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div variants={cardVariant} className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">{t('file_type_distribution', 'File Type Distribution')}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <AnyPie 
                data={fileTypeData} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={100} 
                fill="#8884d8" 
                labelLine={false}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
                  const RADIAN = Math.PI / 180;
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const x = cx + radius * Math.cos(-midAngle * RADIAN);
                  const y = cy + radius * Math.sin(-midAngle * RADIAN);

                  return (
                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                      {`${(percent * 100).toFixed(0)}%`}
                    </text>
                  );
                }}
              >
                {fileTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </AnyPie>
              <AnyTooltip 
                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(5px)', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }} 
                labelStyle={{ color: '#1f2937', fontWeight: 'bold' }} 
              />
              <AnyLegend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </motion.div>
  );
}

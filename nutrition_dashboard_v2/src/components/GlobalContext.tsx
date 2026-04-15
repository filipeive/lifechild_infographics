import React from 'react';
import { motion } from 'framer-motion';
import { GlobalStat, Locale } from '@/lib/index';

interface GlobalContextProps {
  lang: Locale;
  t: {
    globalContext: string;
    globalScale: string;
  };
  stats: GlobalStat[];
}

const GlobalContext: React.FC<GlobalContextProps> = ({ lang, t, stats }) => {
  return (
    <section className="mt-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-6"
      >
        <p className="readable-eyebrow text-xs font-mono uppercase tracking-widest mb-1">{t.globalContext}</p>
        <h2 className="text-foreground text-xl font-bold">
          {t.globalScale}
        </h2>
        <div className="w-12 h-0.5 bg-primary mt-2" />
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label[lang]}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i + 0.3, duration: 0.5 }}
            className="rounded-2xl p-5 flex flex-col gap-2"
            style={{
              background: `${stat.color}10`,
              border: `1px solid ${stat.color}25`,
            }}
          >
            <span
              className="font-black text-3xl md:text-4xl leading-none"
              style={{ color: stat.color, fontFamily: 'Montserrat, sans-serif' }}
            >
              {stat.value}
            </span>
            <p className="readable-copy text-xs leading-snug">{stat.label[lang]}</p>
            <p
              className="text-[10px] font-mono uppercase tracking-wider mt-auto pt-2 border-t"
              style={{ color: `${stat.color}80`, borderColor: `${stat.color}20` }}
            >
              {stat.source}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default GlobalContext;

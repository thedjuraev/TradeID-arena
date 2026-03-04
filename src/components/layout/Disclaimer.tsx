interface DisclaimerProps {
  compact?: boolean;
  className?: string;
}

export function Disclaimer({ compact = false, className = "" }: DisclaimerProps) {
  if (compact) {
    return (
      <div className={`text-xs text-slate-600 ${className}`}>
        ⚠️ TradeID Arena — информационная платформа. Не является инвестиционной
        рекомендацией. Торговля связана с риском потери капитала.
      </div>
    );
  }

  return (
    <div
      className={`bg-slate-900/50 border border-slate-800 rounded-xl p-5 ${className}`}
    >
      <h4 className="text-xs font-semibold text-yellow-500 uppercase tracking-wider mb-2">
        ⚠️ Дисклеймер
      </h4>
      <p className="text-xs text-slate-500 leading-relaxed">
        TradeID Arena — информационная платформа для отслеживания торговых
        результатов. Размещённая информация <strong>не является</strong>{" "}
        инвестиционной рекомендацией, офертой или руководством к действию.
        Торговля на финансовых рынках связана с высоким уровнем риска и может
        привести к потере всего инвестированного капитала. Прошлые результаты не
        гарантируют доходности в будущем. Принимайте решения на основе
        собственного анализа и при необходимости консультируйтесь с лицензированным
        финансовым консультантом.
      </p>
    </div>
  );
}

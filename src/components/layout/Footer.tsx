import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 font-black text-lg mb-3">
              <span className="text-blue-500">▲</span>
              <span className="gradient-text">TradeID Arena</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Верифицированный рейтинг трейдеров. Аналог FaceIT для трейдинга.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Платформа
            </h4>
            <div className="space-y-2">
              <Link href="/leaderboard" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Лидерборд
              </Link>
              <Link href="/seasons" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Сезоны
              </Link>
              <Link href="/companies" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Партнёры
              </Link>
              <Link href="/apply" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Подать заявку
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Правовая информация
            </h4>
            <div className="space-y-2">
              <Link href="/terms" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Пользовательское соглашение
              </Link>
              <Link href="/privacy" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Политика конфиденциальности
              </Link>
              <Link href="/disclaimer" className="block text-xs text-slate-500 hover:text-white transition-colors">
                Дисклеймер
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Контакты
            </h4>
            <div className="space-y-2">
              <a
                href="https://t.me/tradeid_arena"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-slate-500 hover:text-white transition-colors"
              >
                Telegram
              </a>
              <a
                href="mailto:support@tradeid.ru"
                className="block text-xs text-slate-500 hover:text-white transition-colors"
              >
                support@tradeid.ru
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} TradeID Arena. Все права защищены.
          </p>
          <p className="text-xs text-slate-700">
            Торговля на финансовых рынках связана с высоким уровнем риска.
          </p>
        </div>
      </div>
    </footer>
  );
}

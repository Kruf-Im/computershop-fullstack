import { Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-8">
          
          <div className="flex flex-col items-center sm:items-start">
            <Link to="/" className="hover:opacity-80 transition-opacity">
              <h1 className="text-2xl font-bold text-blue-500">
                PCbitStore
              </h1>
            </Link>
            <p className="mt-4 text-sm text-gray-400 max-w-xs">
              Твій надійний провідник у світі комплектуючих та потужних ПК.
            </p>
          </div>

          <div>
            <h3 className="text-gray-100 font-semibold mb-4 uppercase tracking-wider text-sm">Клієнтам</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/account/authorization" onClick={() => window.scrollTo({top:0,left:0, behavior: "smooth"})} className="text-gray-400 hover:text-blue-400 transition-colors">
                  Вхід до кабінету
                </Link>
              </li>
              <li>
                <Link to="/payment" onClick={() => window.scrollTo({top:0,left:0, behavior: "smooth"})} className="text-gray-400 hover:text-blue-400 transition-colors">
                  Оплата
                </Link>
              </li>
              <li>
                <Link to="/delivery" onClick={() => window.scrollTo({top:0,left:0, behavior: "smooth"})} className="text-gray-400 hover:text-blue-400 transition-colors">
                  Доставка
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-gray-100 font-semibold mb-4 uppercase tracking-wider text-sm">Інформація</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/about" onClick={() => window.scrollTo({top:0,left:0, behavior: "smooth"})} className="text-gray-400 hover:text-blue-400 transition-colors">
                  Про нас
                </Link>
              </li>
              <li>
                <Link to="/contacts" onClick={() => window.scrollTo({top:0,left:0, behavior: "smooth"})} className="text-gray-400 hover:text-blue-400 transition-colors">
                  Контакти
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-gray-100 font-semibold mb-4 uppercase tracking-wider text-sm">Контакти</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3 text-gray-400">
                <Phone className="size-4 text-blue-500" />
                <a href="tel:+380999999999" className="hover:text-blue-400 transition-colors">
                  +38 (099) 999-99-99
                </a>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Mail className="size-4 text-blue-500" />
                <a href="mailto:support@pcbitstore.ua" className="hover:text-blue-400 transition-colors">
                  support@pcbitstore.ua
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-center">
          <p className="text-xs text-gray-400">
            Всі права захищені © 2026 PCbitStore
          </p>
        </div>
      </div>
    </footer>
  );
}
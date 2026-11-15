// Картинки предметов для заданий: файлы из src/assets/icons, которые достаёт scripts/pull-icons.py.
// Модуль только для сайта: import.meta.glob понимает сборщик, а не Node, поэтому в проверки каталога он не попадает.
import { iconFile } from '../data/icons'

// Каждая картинка остаётся отдельным файлом: браузер хранит их отдельно от кода сайта, и новые картинки его не раздувают.
const files = import.meta.glob<string>('../assets/icons/*.png', { eager: true, query: '?no-inline', import: 'default' })
const urls = new Map(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1), url]))

/** Адрес картинки предмета. undefined, пока картинку не достали из клиента. */
export const iconUrl = (item: string): string | undefined => urls.get(iconFile(item))

// Проверка каталога заданий. Запуск: npm run test:unit
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { HITECH } from '../src/data/hitech/index.ts'
import { GROUP_OF, SUBTASKS } from '../src/data/hitech/extras.ts'
import { TASK_ICONS } from '../src/data/hitech/icons.ts'
import { iconFile } from '../src/data/icons.ts'
import { isRoleId } from '../src/data/roles.ts'

const c = HITECH

test('84 задания, у каждого есть колонка, подпункты и исполнитель', () => {
  assert.equal(c.tasks.length, 84)
  for (const t of c.tasks) {
    assert.ok(c.groups.some((g) => g.id === t.group), `задание ${t.id}: колонка`)
    assert.ok(t.subtasks.length >= 1 && t.subtasks.length <= 12, `задание ${t.id}: подпункты`)
    assert.ok(t.slots.length >= 1, `задание ${t.id}: исполнитель`)
    for (const s of t.slots) assert.ok(s === 'all' || s === 'any' || isRoleId(s), `задание ${t.id}: роль ${s}`)
    assert.ok(c.epochs.some((e) => e.id === t.epoch), `задание ${t.id}: эпоха`)
    assert.ok(t.title && t.text, `задание ${t.id}: текст`)
  }
})

test('в подпунктах и колонках нет лишних номеров', () => {
  const ids = new Set(c.tasks.map((t) => t.id))
  for (const id of Object.keys(SUBTASKS)) assert.ok(ids.has(Number(id)), `подпункты для несуществующего задания ${id}`)
  for (const id of Object.keys(GROUP_OF)) assert.ok(ids.has(Number(id)), `колонка для несуществующего задания ${id}`)
  assert.equal(Object.keys(GROUP_OF).length, 84)
})

test('связи: 70 штук, зависимость всегда раньше по порядку и не из более поздней эпохи', () => {
  let links = 0
  for (const t of c.tasks) {
    for (const d of t.deps) {
      links++
      const dep = c.taskById.get(d)!
      assert.ok(dep, `задание ${t.id}: нет зависимости ${d}`)
      assert.ok(dep.epoch <= t.epoch, `задание ${t.id}: зависимость ${d} из более поздней эпохи`)
      assert.ok(dep.order < t.order, `задание ${t.id}: зависимость ${d} стоит позже по порядку`)
      assert.ok(dep.opens.includes(t.id))
    }
  }
  assert.equal(links, 70)
})

test('порядок идёт по эпохам без пропусков', () => {
  c.tasks.forEach((t, i) => {
    assert.equal(t.order, i)
    if (i) assert.ok(c.tasks[i - 1].epoch <= t.epoch)
  })
})

test('ряды дерева: связи смотрят только вверх, в клетке одна карточка, пустых рядов нет', () => {
  const cells = new Set<string>()
  for (const t of c.tasks) {
    assert.ok(Number.isInteger(t.level) && t.level >= 1, `задание ${t.id}: ряд`)
    const cell = `${t.epoch}|${t.group}|${t.level}`
    assert.ok(!cells.has(cell), `задание ${t.id}: клетка ${cell} уже занята`)
    cells.add(cell)
    for (const d of t.deps) {
      const dep = c.taskById.get(d)!
      if (dep.epoch === t.epoch) assert.ok(dep.level < t.level, `задание ${t.id} должно стоять выше задания ${d}`)
    }
  }
  for (const e of c.epochs) {
    const levels = new Set(c.tasks.filter((t) => t.epoch === e.id).map((t) => t.level))
    for (let l = 1; l <= Math.max(...levels); l++) assert.ok(levels.has(l), `эпоха ${e.id}: пустой ряд ${l}`)
  }
})

test('порядок совпадает с деревом: снизу вверх, в ряду слева направо', () => {
  const column = new Map(c.groups.map((g, i) => [g.id, i]))
  for (let i = 1; i < c.tasks.length; i++) {
    const a = c.tasks[i - 1]
    const b = c.tasks[i]
    if (a.epoch !== b.epoch) continue
    assert.ok(a.level <= b.level, `задание ${b.id} стоит ниже предыдущего по порядку задания ${a.id}`)
    if (a.level === b.level) assert.ok(column.get(a.group)! < column.get(b.group)!, `задание ${b.id} стоит левее предыдущего по порядку задания ${a.id}`)
  }
})

test('цепочка в одной колонке стоит подряд, как в списке', () => {
  // Задание встаёт сразу над своим условием, если между ними в списке ничего нет.
  for (const [low, high] of [[4, 5], [8, 9], [11, 12], [20, 21], [18, 19], [15, 16], [24, 25], [30, 31], [38, 39], [40, 41], [42, 43], [43, 44], [44, 45], [45, 46], [46, 75]]) {
    const a = c.taskById.get(low)!
    const b = c.taskById.get(high)!
    assert.equal(a.group, b.group)
    assert.equal(b.level, a.level + 1, `задание ${high} должно стоять сразу над заданием ${low}`)
  }
})

test('главная цепочка до вех: 2, 79, 80, 48, 51, 53, 60, 65, 67', () => {
  const chain = [2, 79, 80, 48, 51, 53, 60, 65, 67]
  for (let i = 1; i < chain.length; i++) assert.ok(c.taskById.get(chain[i])!.deps.includes(chain[i - 1]), `${chain[i - 1]} → ${chain[i]}`)
  for (const m of [68, 69, 70, 71, 72]) assert.ok(c.taskById.get(m)!.deps.includes(67))
})

test('квесты: 27 штук, условия либо квест вкладки, либо внешнее; вехи привязаны к заданиям', () => {
  assert.equal(c.quests.length, 27)
  assert.equal(new Set(c.quests.map((q) => q.id)).size, 27)
  for (const q of c.quests) if (q.taskId) assert.ok(c.taskById.has(q.taskId), `квест ${q.name}: задание ${q.taskId}`)
  assert.equal(c.quests.filter((q) => q.milestone).length, 7)
  for (const q of c.quests.filter((x) => x.milestone)) assert.ok(q.taskId, `веха ${q.name} без задания`)
})

test('картинки: у каждого задания свой предмет из игры, повторов нет', () => {
  const byFile = new Map<string, number>()
  const byName = new Map<string, number>()
  for (const t of c.tasks) {
    const { item, name } = t.icon
    assert.match(item, /^[A-Za-z0-9_]+:[A-Za-z0-9_.]+(:\d+)?$/, `задание ${t.id}: идентификатор «${item}» записан не как в игре`)
    assert.ok(name.trim() === name && name, `задание ${t.id}: название предмета`)
    // Имена файлов сравниваем без учёта регистра: на Windows и macOS такие файлы совпали бы.
    const file = iconFile(item).toLowerCase()
    assert.ok(!byFile.has(file), `задания ${byFile.get(file)} и ${t.id}: один и тот же предмет ${item}`)
    assert.ok(!byName.has(name), `задания ${byName.get(name)} и ${t.id}: одно и то же название «${name}»`)
    byFile.set(file, t.id)
    byName.set(name, t.id)
  }
  for (const id of Object.keys(TASK_ICONS)) assert.ok(c.taskById.has(Number(id)), `картинка для несуществующего задания ${id}`)
})

test('картинки: файлы и список текстур относятся только к назначенным предметам', () => {
  const files = new Set(c.tasks.map((t) => iconFile(t.icon.item)))
  const items = new Set(c.tasks.map((t) => t.icon.item))
  const dir = new URL('../src/assets/icons/', import.meta.url)
  const found = existsSync(dir) ? readdirSync(dir) : []
  for (const f of found) assert.ok(files.has(f), `лишняя картинка ${f}: такого предмета нет ни у одного задания`)
  const textures: Record<string, string> = JSON.parse(readFileSync(new URL('../scripts/icon-textures.json', import.meta.url), 'utf8'))
  for (const [item, path] of Object.entries(textures)) {
    assert.ok(items.has(item), `текстура для предмета ${item}, которого нет ни у одного задания`)
    assert.match(path, /^[^/]+\/textures\/.+\.png(#\d+)?$/, `предмет ${item}: путь текстуры`)
    assert.ok(found.includes(iconFile(item)), `предмет ${item}: текстура записана, а картинки нет, запусти scripts/pull-icons.mjs`)
  }
})

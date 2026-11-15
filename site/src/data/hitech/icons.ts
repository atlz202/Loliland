// Картинка задания: предмет из игры, по которому задание узнаётся на дереве с одного взгляда.
// У каждого задания свой предмет, повторов нет: это проверяет tests/catalog.test.ts.
//
// Идентификатор записан как в игре: мод:предмет или мод:предмет:мета. По нему картинка берётся из файлов
// клиента и кладётся в src/assets/icons под именем из iconFile. Достаёт картинки tools/icons.py.
// Пока картинки нет, на дереве на месте задания стоит его номер.
//
// Названия взяты из таблицы названий клиента и из рецептов сервера (ветка data/ispytaniya-quests).
// Пометка «уточнить» стоит там, где мету или название надо сверить с файлами клиента.

/** Имя файла картинки для предмета. В именах файлов двоеточие нельзя, вместо него два подчёркивания. */
export const iconFile = (item: string): string => `${item.replace(/:/g, '__')}.png`

export const TASK_ICONS: Record<number, [item: string, name: string]> = {
  // Эпоха 1
  1: ['appliedenergistics2:tile.BlockController', 'МЭ контроллер'],
  4: ['appliedenergistics2:tile.BlockMolecularAssembler', 'Молекулярный сборщик'],
  78: ['IC2:blockGenerator:2', 'Ядерный реактор'], // уточнить мету: на сервере свои меты IC2, по рецепту из реакторных деталей это :2
  6: ['lolienergistics:entropy_reactor', 'Энтропийный реактор'],
  2: ['lolienergistics:multiply_module:1', 'Молекулярный модуль удачи (5 уровня)'],
  5: ['loli_technologies:tile.BlockWirelessHub', 'МЭ центр беспроводных подключений'],
  3: ['ExtraUtilities:builderswand', 'Жезл строителя'],

  // Эпоха 2
  10: ['appliedenergistics2:item.ItemEncodedPattern', 'Закодированный шаблон'],
  7: ['lolienergistics:reaction_chamber', 'Реакционная камера'],
  11: ['lolienergistics:BlockMolecular:2', 'Легендарный молекулярный преобразователь'],
  20: ['lolienergistics:laser_drill', 'Лазерный бур'],
  77: ['Techguns:basicMachine:4', 'Химическая лаборатория'], // уточнить мету
  17: ['jgendustry:GeneTemplate', 'Генетический шаблон'],
  14: ['loli_dragon_might:spawner', 'Спавнер Хаоса'],
  15: ['lolienergistics:industrial_steam_boiler', 'Промышленный паровой котёл'],
  8: ['IC2:blockMachine:3', 'Дробитель'],
  12: ['lolienergistics:BlockMolecular', 'Молекулярный преобразователь'],
  21: ['loli_utility:FortuneTransformer', 'Преобразователь удачи'],
  18: ['loli_forestry:centrifuge', 'Совершенная Центрифуга'],
  16: ['hielements:legendary_assembly_complex', 'Ядро легендарного сборочного комплекса'],
  9: ['lolienergistics:procedural_assembler', 'Процедурный сборщик'],
  13: ['lolienergistics:BlockMatterCombiner', 'Объединитель жидкой материи'],
  22: ['lolienergistics:BlockNeutronCombiner', 'Объединитель нейтрония'],
  19: ['jgendustry:extractor', 'Экстрактор'],
  23: ['lolienergistics:BlockStoneGenerator', 'Промышленный генератор булыжника'],
  79: ['lolidimensions:lemon', 'Лимон'],
  28: ['Avaritia:Resource:8', 'Звёздное топливо'],
  29: ['loli_dragon_might:outworld_wither_eye', 'Потустороннее око Визера'],

  // Эпоха 3
  34: ['loli_technologies:tile.BlockAssemblyTableAssembler', 'Сборщик сборочного стола'],
  32: ['lolienergistics:BlockMatterSolidX1', 'Твёрдая материя X1'],
  30: ['Techguns:basicMachine:1', 'Металлопресс'], // уточнить мету
  24: ['Forestry:beePrincessGE', 'Принцесса'],
  27: ['hielements:assembly_complex', 'Сборочный цех'],
  35: ['loli_technologies:tile.BlockFusionAssembler', 'Сборщик синтеза'],
  33: ['lolienergistics:legendary_replicator_core', 'Ядро легендарного репликатора'],
  31: ['Techguns:machineMultiBlock:4', 'Контроллер фабрикатора'],
  25: ['loli_forestry:IndustrialApiary', 'Совершенная пасека'],
  81: ['lolidimensions:arch_angel_heart', 'Сердце Архангела'],
  36: ['loli_technologies:tile.BlockNeutroniumAssembler', 'Нейтрониевый сборщик'],
  76: ['OpenComputers:printer', '3D-принтер'],
  84: ['Forestry:beeCombs:4', 'Морозные соты'],
  26: ['Forestry:thermionicTubes:5', 'Алмазная электронная лампа'],
  80: ['Avaritia:Ultimate_Stew', 'Ультимативное рагу'],

  // Эпоха 4
  49: ['uniresources:bucketMana', 'Ведро изначальной маны'],
  37: ['ExtraUtilities:endConstructor', 'QED'],
  38: ['loli_dragon_might:extraterrestrial_soul_transformer', 'Ядро внеземного преобразователя душ'],
  42: ['lolienergistics:energon_synthesizer_core', 'Энергонное ядро синтезатора'],
  39: ['loli_dragon_might:extra_terrestrial_chaos_catalyst', 'Внеземной катализатор хаоса'],
  43: ['lolienergistics:heliospheric_charging_center', 'Гелиосферное зарядное ядро'],
  40: ['hielements:rainbowFragment', 'Радужный фрагмент'],
  44: ['lolienergistics:astrolion_core', 'Ядро: Астролион'],
  41: ['hielements:ender_lamp', 'Лампа Края'], // уточнить название
  45: ['lolienergistics:sun_core', 'Ядро: Солнце'],
  48: ['lolidimensions:ender_dragon_summon_catalyst', 'Катализатор призыва дракона Края'],
  46: ['lolienergistics:sirius_core', 'Ядро: Сириус'],
  82: ['lolidimensions:divine_catalyst', 'Божественный катализатор'],
  75: ['lolienergistics:zodius_core', 'Ядро: Зодиус'],
  47: ['lolienergistics:hardening_bath', 'Ядро закалочной ванны'],

  // Эпоха 5
  50: ['eternalsingularity:eternal_singularity', 'Вечная сингулярность'],
  55: ['lolienergistics:BlockMetalFormer', 'Металлоформовщик'],
  54: ['lolidimensions:draconium_ingot', 'Дракониевый слиток'],
  57: ['loli_utility:FortuneModule:4', 'Модуль удачи (20 уровня)'],
  51: ['lolidimensions:chaos_dragon_heart', 'Сердце дракона Хаоса'],
  56: ['lolienergistics:fluctuation_solar_panel', 'Флуктуационная солнечная панель'],
  52: ['hielements:blizz_rod', 'Леденящий стержень'], // уточнить название
  53: ['lolidimensions:awakened_fire_dragon_heart', 'Пробуждённое сердце дракона Огня'],
  83: ['loli_dragon_might:wither_skeleton_heart', 'Сердце Визер-скелета'],

  // Эпоха 6
  58: ['Avaritia:Resource:6', 'Слиток бесконечности'],
  61: ['lolienergistics:matter_sparkling', 'Искрящаяся материя'],
  59: ['lolienergistics:liquid_neutron_compressor', 'Жидкостный компрессор нейтрония'],
  62: ['loli_forestry:upgrade_luck', 'Улучшение пасеки: Удача'],
  60: ['lolidimensions:awakened_infinity_dragon_heart', 'Пробуждённое сердце дракона Бесконечности'],
  63: ['lolienergistics:crystallization_cooling_complex', 'Ядро охлаждающего комплекса'],

  // Эпоха 7
  64: ['lolienergyrelics:demonic_infinity_catalyst', 'Демонический каталист бесконечности'],
  66: ['hielements:quantum_sediment', 'Квантовый осадок'],
  74: ['lolienergistics:oil_derrick_core_1', 'Ядро нефтяной вышки 1'],
  65: ['lolidimensions:awakened_demonic_infinity_dragon_heart', 'Пробуждённое сердце демонического дракона Бесконечности'],

  // Эпоха 8
  67: ['lolienergyrelics:demonic_infinity_ingot', 'Демонический слиток бесконечности'],
  73: ['betterquesting:submit_station', 'Станция сдачи заданий'], // уточнить название
  70: ['loli_utility:FortuneModule:10', 'Модуль удачи (100 уровня)'],
  71: ['loli_forestry:codex_life', 'Кодекс жизни'],
  69: ['loli_dragon_might:looting_module:10', 'Модуль добычи (100 уровня)'],
  68: ['lolienergistics:3qgen', 'ФКВГ (Ультимативный фиолетовый квантовый генератор)'],
  72: ['lolienergyrelics:ItemDemonSwordInfinity', 'Демонический меч бесконечности'],
}

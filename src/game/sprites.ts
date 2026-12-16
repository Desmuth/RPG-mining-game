import type { EnemyKind, OreId } from './types';
import { ORES } from './data';

type PaletteMap = Record<string, string>;

function makePixelCanvas(
  rows: string[],
  palette: PaletteMap,
): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0]?.length ?? 16;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

function cached(key: string, builder: () => HTMLCanvasElement): HTMLCanvasElement {
  let entry = spriteCache.get(key);
  if (!entry) {
    entry = builder();
    spriteCache.set(key, entry);
  }
  return entry;
}

// 16x16 Blacksmith character (2 walk frames)
export function getPlayerSprite(frame: 0 | 1, armorColor: string, accentColor: string): HTMLCanvasElement {
  return cached(`player_${frame}_${armorColor}_${accentColor}`, () => {
    const rows0 = [
      '.....oooooo.....',
      '....ohhhhhho....',
      '....ohhhhhho....',
      '....osssssso....',
      '....osesseso....',
      '....obbbbbbo....',
      '.....obbbbo.....',
      '...oowaaaawoo...',
      '..ossaaaaaaaso..',
      '..ossaaGGaaaso..',
      '...ooaaaaaaoo...',
      '....oaaaaaao....',
      '....oaa..aao....',
      '....obb..bbo....',
      '....odd..ddo....',
      '....ooo..ooo....',
    ];
    const rows1 = [
      '.....oooooo.....',
      '....ohhhhhho....',
      '....ohhhhhho....',
      '....osssssso....',
      '....osesseso....',
      '....obbbbbbo....',
      '.....obbbbo.....',
      '...oowaaaawoo...',
      '..ossaaaaaaaso..',
      '..ossaaGGaaaso..',
      '...ooaaaaaaoo...',
      '....oaaaaaao....',
      '....oaa..aao....',
      '...obb....bbo...',
      '...odd....ddo...',
      '...ooo....ooo...',
    ];
    return makePixelCanvas(frame === 0 ? rows0 : rows1, {
      o: '#161114',
      h: '#5c3322', // hair
      s: '#f1c29b', // skin
      e: '#1f1924', // eyes
      b: '#432518', // beard
      w: '#e2d9ce', // shirt collar/sleeves
      a: armorColor,
      G: accentColor,
      d: '#2c1f1a', // boots
    });
  });
}

// 16x16 Anvil
export function getAnvilSprite(): HTMLCanvasElement {
  return cached('anvil', () =>
    makePixelCanvas(
      [
        '................',
        '................',
        '................',
        '....oooooooooo..',
        '..ooHHHHHHHHHho.',
        '.oHHHHHHHHHhhoo.',
        '..oooHHHHHooo...',
        '.....oMMMo......',
        '.....oMMMo......',
        '....ooMMMoo.....',
        '...oMMMMMMMo....',
        '..oMMMMMMMMMo...',
        '..ooooooooooo...',
        '................',
        '................',
        '................',
      ],
      {
        o: '#131116',
        H: '#94a3b8',
        h: '#e2e8f0',
        M: '#475569',
      },
    ),
  );
}

// 16x16 Forge Furnace (2 ember frames)
export function getFurnaceSprite(frame: 0 | 1): HTMLCanvasElement {
  return cached(`furnace_${frame}`, () => {
    const rows =
      frame === 0
        ? [
            '....oooooooo....',
            '...osssssssso...',
            '..osssSSSSssso..',
            '..osSSSSSSSSso..',
            '.ossSSooooSSsso.',
            '.ossSoFFFFoSsso.',
            '.ossSoFYYFoSsso.',
            '.ossSoFFFFoSsso.',
            '.ossSoRYYRoSsso.',
            '.ossSoRRRRoSsso.',
            '.ossssoooosssso.',
            '.osssSSSSSSssso.',
            '.osssssssssssso.',
            '.oooooooooooooo.',
            '................',
            '................',
          ]
        : [
            '....oooooooo....',
            '...osssssssso...',
            '..osssSSSSssso..',
            '..osSSSSSSSSso..',
            '.ossSSooooSSsso.',
            '.ossSoRFFRoSsso.',
            '.ossSoFYYFoSsso.',
            '.ossSoYFFYoSsso.',
            '.ossSoFRRFoSsso.',
            '.ossSoRRRRoSsso.',
            '.ossssoooosssso.',
            '.osssSSSSSSssso.',
            '.osssssssssssso.',
            '.oooooooooooooo.',
            '................',
            '................',
          ];
    return makePixelCanvas(rows, {
      o: '#151014',
      s: '#57534e',
      S: '#78716c',
      F: '#f97316',
      Y: '#fde047',
      R: '#dc2626',
    });
  });
}

// 16x16 Uniform Ore Boulder (identical stone rock concealing a mixed ore deposit)
export function getMysteryOreRockSprite(): HTMLCanvasElement {
  return cached('mystery_ore_rock', () =>
    makePixelCanvas(
      [
        '................',
        '......oooo......',
        '....oorrrroo....',
        '...orRSSSsrrro..',
        '..orrSShhSsRro..',
        '..orrrSSSrrSSo..',
        '.orrRrrrrrrShSo.',
        '.orrSSrrrrrSSro.',
        '.orSShrrrrrrrro.',
        '.orrSSrrSSrrrrro',
        '.orrrrrSShSSrrro',
        '..orrrrrSSSrrro.',
        '..orrrrrrrrrrro.',
        '...ooooooooooo..',
        '................',
        '................',
      ],
      {
        o: '#151218',
        r: '#3f3f46',
        R: '#52525b',
        S: '#71717a',
        s: '#71717a',
        h: '#a1a1aa',
      },
    ),
  );
}

// Legacy alias kept for compatibility
export function getOreVeinSprite(_oreId: OreId): HTMLCanvasElement {
  return getMysteryOreRockSprite();
}

// 10x10 Ore Nugget pickup
export function getOrePickupSprite(oreId: OreId): HTMLCanvasElement {
  return cached(`pickup_${oreId}`, () => {
    const ore = ORES[oreId];
    return makePixelCanvas(
      [
        '...oooo...',
        '..oCHCCo..',
        '.oCHCCCCo.',
        '.oCCCCCCo.',
        '.oCCddCCo.',
        '..oddddo..',
        '...oooo...',
      ],
      {
        o: '#120f15',
        C: ore.color,
        H: ore.highlight,
        d: ore.rockTint,
      },
    );
  });
}

// 16x16 Wooden Exit Ladder
export function getExitLadderSprite(): HTMLCanvasElement {
  return cached('exit_ladder', () =>
    makePixelCanvas(
      [
        '...oo......oo...',
        '...oWo....oWo...',
        '...oWooooooWo...',
        '...oWWWWWWWWo...',
        '...oWo....oWo...',
        '...oWo....oWo...',
        '...oWooooooWo...',
        '...oWWWWWWWWo...',
        '...oWo....oWo...',
        '...oWo....oWo...',
        '...oWooooooWo...',
        '...oWWWWWWWWo...',
        '...oWo....oWo...',
        '...oWo....oWo...',
        '...oo......oo...',
        '................',
      ],
      {
        o: '#1c120d',
        W: '#b45309',
      },
    ),
  );
}

// 16x16 Stone Stairs Down
export function getStairsDownSprite(): HTMLCanvasElement {
  return cached('stairs_down', () =>
    makePixelCanvas(
      [
        '..oooooooooooo..',
        '.oSSSSSSSSSSSSo.',
        '.oSddddddddddSo.',
        '.oSdssssssssdSo.',
        '.oSddddddddsdSo.',
        '.oSddssssssddSo.',
        '.oSddddddddsdSo.',
        '.oSdddsssssddSo.',
        '.oSddddddddddSo.',
        '.oSddddoooooodo.',
        '.oSdddooooooodo.',
        '.oSdddooooooodo.',
        '.oSdddooooooodo.',
        '..oooooooooooo..',
        '................',
        '................',
      ],
      {
        o: '#0c0a0f',
        S: '#64748b',
        s: '#94a3b8',
        d: '#334155',
      },
    ),
  );
}

// Enemy pixel sprites
export function getEnemySprite(kind: EnemyKind, frame: 0 | 1): HTMLCanvasElement {
  return cached(`enemy_${kind}_${frame}`, () => {
    switch (kind) {
      case 'slime': {
        const rows =
          frame === 0
            ? [
                '................',
                '................',
                '................',
                '.....oooooo.....',
                '...oohgggggoo...',
                '..ohhggggggggo..',
                '..ohgggggggggo..',
                '.oggggegggegggo.',
                '.oggggegggegggo.',
                '.oggggggggggggo.',
                '.odggggggggggdo.',
                '..oddddddddddo..',
                '...oooooooooo...',
                '................',
                '................',
                '................',
              ]
            : [
                '................',
                '................',
                '................',
                '................',
                '....oooooooo....',
                '..oohgggggggoo..',
                '.ohhggggggggggo.',
                '.oggggegggegggo.',
                '.oggggegggegggo.',
                '.oggggggggggggo.',
                '.oddddddddddddo.',
                '..oooooooooooo..',
                '................',
                '................',
                '................',
                '................',
              ];
        return makePixelCanvas(rows, {
          o: '#101c11',
          g: '#4ade80',
          h: '#bbf7d0',
          d: '#15803d',
          e: '#0f172a',
        });
      }
      case 'bat': {
        const rows =
          frame === 0
            ? [
                '................',
                '..oo........oo..',
                '.oppo......oppo.',
                '.opppoo..oopppo.',
                '..oppppppppppo..',
                '...ooppeeppoo...',
                '....oppppppo....',
                '.....oppppo.....',
                '......oooo......',
                '................',
              ]
            : [
                '................',
                '................',
                '.....oooooo.....',
                '....oppppppo....',
                '..ooppeeppppoo..',
                '.oppppppppppppo.',
                '.oppooppppooppo.',
                '..oo..oooo..oo..',
                '................',
                '................',
              ];
        return makePixelCanvas(rows, {
          o: '#130e1c',
          p: '#7e5bef',
          e: '#fb7185',
        });
      }
      case 'beetle': {
        return makePixelCanvas(
          [
            '....oo....oo....',
            '...oHHo..oHHo...',
            '....oHo..oHo....',
            '...oooooooooo...',
            '..oSSssssssSSo..',
            '.oSSsSSSSSSsSSo.',
            '.oSseSSSSSSeSSo.',
            '.oSSSSSSSSSSSSo.',
            '.oSSdSSSSSSdSSo.',
            '.oSSddddddddSSo.',
            '..ooSSSSSSSSoo..',
            '..o.oooooooo.o..',
            '.o............o.',
            '................',
          ],
          {
            o: '#111318',
            S: '#475569',
            s: '#94a3b8',
            d: '#1e293b',
            H: '#d97706',
            e: '#ef4444',
          },
        );
      }
      case 'spore_caster': {
        return makePixelCanvas(
          [
            '....oooooooo....',
            '..oocCCCCCCCoo..',
            '.ocCHCcCCCcCHco.',
            '.oCCCCCCCCCccco.',
            '..oooooooooooo..',
            '....owwwwwwo....',
            '....owewwewo....',
            '....owwwwwwo....',
            '...oowppppwoo...',
            '...oppppppppo...',
            '....oppppppo....',
            '....odd..ddo....',
            '....ooo..ooo....',
            '................',
          ],
          {
            o: '#14111a',
            C: '#06b6d4',
            c: '#0e7490',
            H: '#cffafe',
            w: '#e2e8f0',
            e: '#f43f5e',
            p: '#4338ca',
            d: '#1e1b4b',
          },
        );
      }
      case 'magma_imp': {
        return makePixelCanvas(
          [
            '..oo........oo..',
            '..oYo......oYo..',
            '...oRooooooRo...',
            '...oRRRRRRRRo...',
            '..oRRYRRRRYYRo..',
            '..oRRRRRRRRRRo..',
            '...oRRoYYoRRo...',
            '..oRRRRRRRRRRo..',
            '.oRRoRRRRRRoRRo.',
            '..oo.oRRRRo.oo..',
            '.....oR..Ro.....',
            '....oDo..oDo....',
            '....ooo..ooo....',
            '................',
          ],
          {
            o: '#190c0c',
            R: '#dc2626',
            Y: '#fde047',
            D: '#7f1d1d',
          },
        );
      }
      case 'obsidian_golem': {
        return makePixelCanvas(
          [
            '....oooooooo....',
            '...oBBBBBBBBo...',
            '..oBBbBBBBbBBo..',
            '..oBBeBBBBeBBo..',
            '.ooBBBBBBBBBBoo.',
            'oBBBooFFFFooBBBo',
            'oBBBoFYYYYFoBBBo',
            'oBBBooFFFFooBBBo',
            'oBBBBBBBBBBBBBBo',
            'oBBoBBBBBBBBoBBo',
            '.oo.oBBooBBo.oo.',
            '....oBBo.BBo....',
            '....oBBo.BBo....',
            '....oooo.ooo....',
          ],
          {
            o: '#09090d',
            B: '#27272a',
            b: '#52525b',
            e: '#fb923c',
            F: '#ea580c',
            Y: '#fef08a',
          },
        );
      }
      case 'crystal_wraith': {
        return makePixelCanvas(
          [
            '......oooo......',
            '.....oAAAAo.....',
            '....oAAHHAAo....',
            '...oAAAAAAAAo...',
            '...oAAeAAeAAo...',
            '..ooAAAAAAAAoo..',
            '.oAAoAAAAAAoAAo.',
            '..oo.oAAAAo.oo..',
            '.....oAddAo.....',
            '....oAA..AAo....',
            '....oA....Ao....',
            '.....o....o.....',
            '................',
          ],
          {
            o: '#140b24',
            A: '#a855f7',
            H: '#f3e8ff',
            e: '#38bdf8',
            d: '#581c87',
          },
        );
      }
    }
  });
}

// 16x16 Garden Flower Patch
export function getFlowerSprite(variant: number): HTMLCanvasElement {
  return cached(`flower_${variant % 3}`, () => {
    const petal = variant % 3 === 0 ? '#fbbf24' : variant % 3 === 1 ? '#60a5fa' : '#f472b6';
    return makePixelCanvas(
      [
        '................',
        '................',
        '....pp....pp....',
        '...pYYp..pYYp...',
        '....pp....pp....',
        '....g......g....',
        '...gg.pp..gg....',
        '.....pYYp.......',
        '......pp........',
        '......gg........',
        '................',
      ],
      {
        p: petal,
        Y: '#fef9c3',
        g: '#22c55e',
      },
    );
  });
}

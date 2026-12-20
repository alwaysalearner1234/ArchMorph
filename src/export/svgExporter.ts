import { CanonicalProjectModel, OpeningSpec, RoomPolygon } from '../contracts/canonicalModel';
import { cloneAdvisory } from './advisory';
import { sanitizeModel, slugify } from './sanitize';
import { ExportBundle, ExportOptions } from './types';

const SCALE = 26;
const PAD = 26;
const MARGIN = 28;
const PANEL_GAP = 20;
const TITLE_BLOCK_HEIGHT = 132;

const ROOM_FILL: Record<RoomPolygon['kind'], string> = {
  living: '#EFF6FF',
  kitchen: '#F0FDF4',
  bedroom: '#F8FAFC',
  bathroom: '#F1F5F9',
  study: '#F5F3FF',
  corridor: '#FEFCE8',
  stairwell: '#FFF7ED',
  entry: '#F8FAFC',
};

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const wrapText = (value: string, maxChars: number): string[] => {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current.length > 0) {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current.length > 0) {
    lines.push(current);
  }
  return lines;
};

function renderOpening(opening: OpeningSpec, room: RoomPolygon, pad: number): string {
  const x = pad + room.x * SCALE;
  const y = pad + room.y * SCALE;
  const w = room.width * SCALE;
  const h = room.height * SCALE;
  const length = opening.widthM * SCALE;
  const offset = opening.offsetM * SCALE;
  const stroke =
    opening.kind === 'egress-window'
      ? '#0369A1'
      : opening.kind === 'exterior-door'
      ? '#1D4ED8'
      : '#0EA5E9';

  let x1 = x;
  let y1 = y;
  let x2 = x + length;
  let y2 = y;

  if (opening.wall === 'south') {
    y1 = y + h;
    y2 = y + h;
    x1 = x + offset;
    x2 = x + offset + length;
  } else if (opening.wall === 'west') {
    x1 = x;
    x2 = x;
    y1 = y + offset;
    y2 = y + offset + length;
  } else if (opening.wall === 'east') {
    x1 = x + w;
    x2 = x + w;
    y1 = y + offset;
    y2 = y + offset + length;
  } else {
    x1 = x + offset;
    x2 = x + offset + length;
    y1 = y;
    y2 = y;
  }

  return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(
    2
  )}" y2="${y2.toFixed(2)}" stroke="${stroke}" stroke-width="4" stroke-linecap="butt" />`;
}

/**
 * Exports a clean, advisory-stamped SVG floor plan for every level.
 * Invalid geometry is sanitized with warnings instead of aborting the export.
 */
export function exportSvg(
  model: CanonicalProjectModel,
  options: ExportOptions = {}
): ExportBundle {
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();
  const generatedAt = options.generatedAt ?? new Date().toISOString();

  const floors = Array.from(new Set(safeModel.rooms.map((room) => room.floorIndex))).sort(
    (a, b) => a - b
  );
  if (floors.length === 0) {
    floors.push(0);
  }

  const panelWidth = safeModel.plot.widthM * SCALE + PAD * 2;
  const panelHeight = safeModel.plot.depthM * SCALE + PAD * 2 + 22;
  const totalWidth = panelWidth + MARGIN * 2;
  const totalHeight =
    TITLE_BLOCK_HEIGHT + floors.length * (panelHeight + PANEL_GAP) + MARGIN;

  const advisoryLines = wrapText(advisory.notice, 118);
  const metadata = escapeXml(JSON.stringify({ advisory, generatedAt }));

  const parts: string[] = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}" role="img" aria-label="ArchMorph floor plan export for ${escapeXml(
      safeModel.name
    )}">`
  );
  parts.push(`<metadata id="archmorph-advisory">${metadata}</metadata>`);
  parts.push(`<rect width="${totalWidth}" height="${totalHeight}" fill="#FFFFFF" />`);

  parts.push(
    `<text x="${MARGIN}" y="34" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#0F172A">${escapeXml(
      safeModel.name
    )}</text>`
  );
  parts.push(
    `<text x="${MARGIN}" y="56" font-family="Helvetica, Arial, sans-serif" font-size="11" fill="#475569">Version ${escapeXml(
      String(safeModel.version)
    )} · Plot ${safeModel.plot.widthM} x ${safeModel.plot.depthM} m · Front orientation ${escapeXml(
      safeModel.plot.frontOrientation
    )} · Generated ${escapeXml(generatedAt)}</text>`
  );
  parts.push(
    `<text x="${MARGIN}" y="76" font-family="Helvetica, Arial, sans-serif" font-size="10" font-weight="700" fill="#B45309">ADVISORY · EARLY-STAGE CONCEPT ONLY</text>`
  );
  advisoryLines.forEach((line, index) => {
    parts.push(
      `<text x="${MARGIN}" y="${94 + index * 13}" font-family="Helvetica, Arial, sans-serif" font-size="10" fill="#92400E">${escapeXml(
        line
      )}</text>`
    );
  });

  floors.forEach((floor, floorPosition) => {
    const originY = TITLE_BLOCK_HEIGHT + floorPosition * (panelHeight + PANEL_GAP);
    const panelRooms = safeModel.rooms.filter((room) => room.floorIndex === floor);
    const floorLabel = floor === 0 ? 'Ground Floor (Level 0)' : `Upper Floor (Level ${floor})`;

    parts.push(
      `<text x="${MARGIN}" y="${originY + 14}" font-family="Helvetica, Arial, sans-serif" font-size="12" font-weight="700" fill="#0F172A">${escapeXml(
        floorLabel
      )}</text>`
    );

    const pad = PAD;
    const plotX = MARGIN + pad;
    const plotY = originY + 22 + pad;

    parts.push(
      `<rect x="${plotX}" y="${plotY}" width="${(safeModel.plot.widthM * SCALE).toFixed(
        2
      )}" height="${(safeModel.plot.depthM * SCALE).toFixed(
        2
      )}" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5" />`
    );

    parts.push(
      `<rect x="${(plotX + safeModel.plot.sideSetbackM * SCALE).toFixed(2)}" y="${(
        plotY +
        safeModel.plot.frontSetbackM * SCALE
      ).toFixed(2)}" width="${(
        (safeModel.plot.widthM - safeModel.plot.sideSetbackM * 2) *
        SCALE
      ).toFixed(2)}" height="${(
        (safeModel.plot.depthM - safeModel.plot.frontSetbackM - safeModel.plot.rearSetbackM) *
        SCALE
      ).toFixed(
        2
      )}" fill="none" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4 4" />`
    );

    parts.push(
      `<text x="${(plotX + (safeModel.plot.widthM * SCALE) / 2).toFixed(
        2
      )}" y="${plotY - 8}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="10" fill="#64748B">NORTH / FRONT (${safeModel.plot.widthM} m)</text>`
    );

    const roomX = (room: RoomPolygon): number => plotX + room.x * SCALE;
    const roomY = (room: RoomPolygon): number => plotY + room.y * SCALE;

    for (const room of panelRooms) {
      const x = roomX(room);
      const y = roomY(room);
      const w = room.width * SCALE;
      const h = room.height * SCALE;

      parts.push(
        `<g id="${escapeXml(room.id)}"><rect x="${x.toFixed(2)}" y="${y.toFixed(
          2
        )}" width="${w.toFixed(2)}" height="${h.toFixed(
          2
        )}" fill="${ROOM_FILL[room.kind]}" stroke="#334155" stroke-width="1.5" />`
      );

      if (room.kind === 'stairwell') {
        for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) {
          parts.push(
            `<line x1="${(x + 5).toFixed(2)}" y1="${(y + h * t).toFixed(2)}" x2="${(
              x +
              w -
              5
            ).toFixed(2)}" y2="${(y + h * t).toFixed(2)}" stroke="#9A3412" stroke-width="1" opacity="0.65" />`
          );
        }
      }

      parts.push(
        `<text x="${(x + w / 2).toFixed(2)}" y="${(y + h / 2 - 3).toFixed(
          2
        )}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="10" font-weight="600" fill="#0F172A">${escapeXml(
          room.name
        )}</text>`
      );
      parts.push(
        `<text x="${(x + w / 2).toFixed(2)}" y="${(y + h / 2 + 10).toFixed(
          2
        )}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="9" fill="#475569">${room.width.toFixed(
          1
        )} x ${room.height.toFixed(1)} m</text>`
      );
      parts.push(`</g>`);
    }

    for (const room of panelRooms) {
      for (const opening of safeModel.openings.filter((item) => item.roomId === room.id)) {
        parts.push(renderOpening(opening, room, pad));
      }
    }
  });

  parts.push(`</svg>`);

  return {
    format: 'svg',
    generatedAt,
    artifacts: [
      {
        filename: `${slugify(safeModel.name)}-floor-plan.svg`,
        mimeType: 'image/svg+xml',
        content: parts.join('\n'),
      },
    ],
    warnings,
    advisory,
  };
}

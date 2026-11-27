import { cache, every } from "@aicore8/lib/client";

/**
 * Server ids over the heads of players within 10 m while the board is open (kora_scoreboard client.lua, GPL-3.0).
 * Players near are found twice a second; the per-frame draw runs only while the board is open and someone is near.
 */
const RANGE = 10;
let near: Array<{ ped: number; label: string }> = [];
let tick: number | null = null;

function scan(): void {
  const [x = 0, y = 0, z = 0] = GetEntityCoords(cache.ped, false);
  near = [];
  for (const player of GetActivePlayers() as number[]) {
    const ped = GetPlayerPed(player);
    if (!DoesEntityExist(ped) || !IsEntityVisible(ped)) continue;
    const [px = 0, py = 0, pz = 0] = GetEntityCoords(ped, false);
    if (Math.hypot(px - x, py - y, pz - z) <= RANGE)
      near.push({ ped, label: `[${GetPlayerServerId(player)}]` });
  }
  if (near.length > 0 && tick === null) tick = setTick(draw);
  else if (near.length === 0 && tick !== null) stopDraw();
}

function draw(): void {
  for (const { ped, label } of near) {
    if (!DoesEntityExist(ped)) continue;
    const [x = 0, y = 0, z = 0] = GetEntityCoords(ped, false);
    SetTextScale(0.35, 0.35);
    SetTextFont(4);
    SetTextColour(255, 255, 255, 215);
    SetTextCentre(true);
    BeginTextCommandDisplayText("STRING");
    AddTextComponentSubstringPlayerName(label);
    SetDrawOrigin(x, y, z + 1, 0);
    EndTextCommandDisplayText(0, 0);
    DrawRect(0, 0.0125, 0.017 + label.length / 370, 0.03, 0, 0, 0, 75);
    ClearDrawOrigin();
  }
}

function stopDraw(): void {
  if (tick !== null) clearTick(tick);
  tick = null;
}

const scanner = every(500, scan, { active: false, name: "overhead ids" });

export function setOverhead(on: boolean): void {
  scanner.set(on);
  if (on) return scan();
  stopDraw();
  near = [];
}

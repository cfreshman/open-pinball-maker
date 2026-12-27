/*
 * VPDB - Virtual Pinball Database
 * Copyright (C) 2019 freezy <freezy@vpdb.io>
 *
 * This program is free software; you can redistribute it and/or
 * modify it under the terms of the GNU General Public License
 * as published by the Free Software Foundation; either version 2
 * of the License, or (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.
 */
export var Event;
(function (Event) {
    // Table
    Event[Event["GameEventsKeyDown"] = 1000] = "GameEventsKeyDown";
    Event[Event["GameEventsKeyUp"] = 1001] = "GameEventsKeyUp";
    Event[Event["GameEventsInit"] = 1002] = "GameEventsInit";
    Event[Event["GameEventsMusicDone"] = 1003] = "GameEventsMusicDone";
    Event[Event["GameEventsExit"] = 1004] = "GameEventsExit";
    Event[Event["GameEventsPaused"] = 1005] = "GameEventsPaused";
    Event[Event["GameEventsUnPaused"] = 1006] = "GameEventsUnPaused";
    // Surface
    Event[Event["SurfaceEventsSlingshot"] = 1101] = "SurfaceEventsSlingshot";
    // Flipper
    Event[Event["FlipperEventsCollide"] = 1200] = "FlipperEventsCollide";
    // Timer
    Event[Event["TimerEventsTimer"] = 1300] = "TimerEventsTimer";
    // Spinner
    Event[Event["SpinnerEventsSpin"] = 1301] = "SpinnerEventsSpin";
    // HitTarget
    Event[Event["TargetEventsDropped"] = 1302] = "TargetEventsDropped";
    Event[Event["TargetEventsRaised"] = 1303] = "TargetEventsRaised";
    // Light Sequencer
    Event[Event["LightSeqEventsPlayDone"] = 1320] = "LightSeqEventsPlayDone";
    // Plunger
    // PluFrames = 464,
    // Width = 465,
    // ZAdjust = 466,
    //
    // RodDiam = 467,
    // RingDiam = 468,
    // RingThickness = 469,
    // SpringDiam = 470,
    // TipShape = 471,
    // SpringGauge = 472,
    // SpringLoops = 473,
    // RingGap = 474,
    // SpringEndLoops = 475,
    // Generic
    Event[Event["HitEventsHit"] = 1400] = "HitEventsHit";
    Event[Event["HitEventsUnhit"] = 1401] = "HitEventsUnhit";
    Event[Event["LimitEventsEOS"] = 1402] = "LimitEventsEOS";
    Event[Event["LimitEventsBOS"] = 1403] = "LimitEventsBOS";
})(Event || (Event = {}));

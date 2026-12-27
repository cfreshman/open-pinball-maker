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
import { Vertex2D } from '../math/vertex2d';
import { Vertex3D } from '../math/vertex3d';
import { Pool } from '../util/object-pool';
export class CollisionEvent {
    constructor(ball) {
        /**
         * Set to true if impact velocity is ~0
         */
        this.isContact = false;
        /**
         * When the collision happens (relative to current physics state)
         */
        this.hitTime = 0;
        /**
         * Hit distance
         */
        this.hitDistance = 0;
        /**
         * Additional collision information
         */
        this.hitNormal = new Vertex3D();
        /**
         * Only "correctly" used by plunger and flipper
         */
        this.hitVel = new Vertex2D();
        /**
         * Only set if isContact is true
         */
        this.hitOrgNormalVelocity = 0;
        /**
         * Currently only one bit is used (hitmoment == 0 or not)
         */
        this.hitMomentBit = true;
        /**
         * UnHit signal/direction of hit/side of hit (spinner/gate)
         */
        this.hitFlag = false;
        this.ball = ball;
    }
    static claim(ball) {
        const event = CollisionEvent.POOL.get();
        event.ball = ball;
        return event;
    }
    static release(...events) {
        for (const event of events) {
            CollisionEvent.POOL.release(event);
        }
    }
    static reset(event) {
        delete event.ball;
        delete event.obj;
        event.isContact = false;
        event.hitTime = 0;
        event.hitDistance = 0;
        event.hitNormal.setZero();
        event.hitVel.setZero();
        event.hitOrgNormalVelocity = 0;
        event.hitMomentBit = true;
        event.hitFlag = false;
    }
    clear() {
        this.obj = undefined;
    }
    set(coll) {
        this.ball = coll.ball;
        this.obj = coll.obj;
        this.isContact = coll.isContact;
        this.hitTime = coll.hitTime;
        this.hitDistance = coll.hitDistance;
        this.hitNormal.set(coll.hitNormal);
        this.hitVel.set(coll.hitVel.x, coll.hitVel.y);
        this.hitOrgNormalVelocity = coll.hitOrgNormalVelocity;
        this.hitMomentBit = coll.hitMomentBit;
        this.hitFlag = coll.hitFlag;
        return this;
    }
}
CollisionEvent.POOL = new Pool(CollisionEvent);

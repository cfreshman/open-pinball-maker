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
import { Event } from '../game/event';
import { degToRad } from '../math/float';
import { FRect3D } from '../math/frect3d';
import { Vertex3D } from '../math/vertex3d';
import { CollisionEvent } from './collision-event';
import { CollisionType } from './collision-type';
export class HitObject {
    constructor() {
        this.threshold = 0; // threshold for firing an event (usually (always??) normal dot ball-velocity)
        this.hitBBox = new FRect3D();
        this.elasticity = 0.3;
        this.elasticityFalloff = 0;
        this.friction = 0.3;
        this.scatter = 0; // in radians
        this.objType = CollisionType.Null;
        this.isEnabled = true;
        /**
         * FireEvents for m_obj?
         */
        this.fe = false;
        /**
         * currently only used to determine which HitTriangles/HitLines/HitPoints
         * are being part of the same Primitive element m_obj, to be able to early
         * out intersection traversal if primitive is flagged as not collidable
         */
        this.e = false;
    }
    /**
     * apply contact forces for the given time interval. Ball, Spinner and Gate do nothing here, Flipper has a specialized handling
     * @param coll
     * @param dTime
     * @param physics
     * @constructor
     */
    contact(coll, dTime, physics) {
        coll.ball.hit.handleStaticContact(coll, this.friction, dTime, physics);
    }
    setFriction(friction) {
        this.friction = friction;
        return this;
    }
    setScatter(scatter) {
        this.scatter = scatter;
        return this;
    }
    fireHitEvent(ball) {
        if (this.obj && this.fe && this.isEnabled) {
            // is this the same place as last event? if same then ignore it
            const posDiff = ball.hit.eventPos.clone(true).sub(ball.state.pos);
            const distLs = posDiff.lengthSq();
            Vertex3D.release(posDiff);
            // remember last collide position
            ball.hit.eventPos.set(ball.state.pos.x, ball.state.pos.y, ball.state.pos.z);
            // hit targets when used with a captured ball have always a too small distance
            const normalDist = (this.objType === CollisionType.HitTarget) ? 0.0 : 0.25; // magic distance
            if (distLs > normalDist) { // must be a new place if only by a little
                this.obj.fireGroupEvent(Event.HitEventsHit);
            }
        }
    }
    setElasticity(elasticity, elasticityFalloff) {
        this.elasticity = elasticity;
        if (elasticityFalloff !== undefined) {
            this.elasticityFalloff = elasticityFalloff;
        }
        return this;
    }
    setZ(zLow, zHigh) {
        this.hitBBox.zlow = zLow;
        this.hitBBox.zhigh = zHigh;
        return this;
    }
    setEnabled(isEnabled) {
        this.isEnabled = isEnabled;
    }
    setType(type) {
        this.objType = type;
    }
    doHitTest(ball, coll, physics) {
        if (!ball) {
            return;
        }
        if (this.obj && this.obj.abortHitTest && this.obj.abortHitTest()) {
            return;
        }
        const newColl = CollisionEvent.claim(ball);
        const newTime = this.hitTest(ball, coll.hitTime, !physics.recordContacts ? coll : newColl, physics);
        const validHit = newTime >= 0 && newTime <= coll.hitTime;
        if (!physics.recordContacts) { // simply find first event
            if (validHit) {
                coll.ball = ball;
                coll.obj = this;
                coll.hitTime = newTime;
            }
            CollisionEvent.release(newColl);
        }
        else { // find first collision, but also remember all contacts
            if (newColl.isContact || validHit) {
                newColl.ball = ball;
                newColl.obj = this;
                if (newColl.isContact) {
                    physics.contacts.push(newColl);
                }
                else { // if (validhit)
                    coll.set(newColl);
                    coll.hitTime = newTime;
                    CollisionEvent.release(newColl);
                }
            }
            else {
                CollisionEvent.release(newColl);
            }
        }
    }
    applyPhysics(data, table) {
        const mat = table.getMaterial(data.szPhysicsMaterial);
        if (mat && !data.overwritePhysics) {
            this.setElasticity(mat.elasticity, mat.elasticityFalloff);
            this.setFriction(mat.friction);
            this.setScatter(degToRad(mat.scatterAngle));
        }
        else {
            this.setElasticity(data.elasticity, data.elasticityFalloff);
            this.setFriction(data.friction);
            this.setScatter(degToRad(data.scatter));
        }
        this.setEnabled(data.isCollidable);
    }
}

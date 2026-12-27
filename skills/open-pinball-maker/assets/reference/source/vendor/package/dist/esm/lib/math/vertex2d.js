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
/* tslint:disable:variable-name adjacent-overload-signatures */
import { Pool } from '../util/object-pool';
import { f4 } from './float';
export class Vertex2D {
    constructor(x, y) {
        this.isVector2 = true;
        this.isVector3 = false;
        this.x = x || 0;
        this.y = y || 0;
    }
    set x(_x) { this._x = f4(_x); }
    set y(_y) { this._y = f4(_y); }
    get x() { return this._x; }
    get y() { return this._y; }
    static get(buffer) {
        const v2 = new Vertex2D();
        v2.x = buffer.readFloatLE(0);
        v2.y = buffer.readFloatLE(4);
        return v2;
    }
    static claim(x, y) {
        return Vertex2D.POOL.get().set(x || 0, y || 0);
    }
    static release(...vertices) {
        for (const vertex of vertices) {
            Vertex2D.POOL.release(vertex);
        }
    }
    static reset(v) {
        v.set(0, 0);
    }
    set(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }
    setZero() {
        return this.set(0, 0);
    }
    clone(recycle = false) {
        if (recycle) {
            return Vertex2D.POOL.get().set(this._x, this._y);
        }
        return new Vertex2D(this._x, this._y);
    }
    add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }
    addAndRelease(v) {
        this.add(v);
        Vertex2D.release(v);
        return this;
    }
    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }
    subAndRelease(v) {
        this.sub(v);
        Vertex2D.release(v);
        return this;
    }
    normalize() {
        return this.divideScalar(this.length() || 1);
    }
    divideScalar(scalar) {
        return this.multiplyScalar(f4(1 / scalar));
    }
    multiplyScalar(scalar) {
        this.x *= f4(scalar);
        this.y *= f4(scalar);
        return this;
    }
    length() {
        return f4(Math.sqrt(f4(f4(this.x * this.x) + f4(this.y * this.y))));
    }
    lengthSq() {
        return this.x * this.x + this.y * this.y;
    }
    dot(pv) {
        return this.x * pv.x + this.y * pv.y;
    }
    equals(v) {
        if (!v) {
            return false;
        }
        return this.x === v.x && this.y === v.y;
    }
}
Vertex2D.POOL = new Pool(Vertex2D);
export class RenderVertex extends Vertex2D {
    constructor(x, y) {
        super(x, y);
        this.fSmooth = false;
        this.fSlingshot = false;
        this.fControlPoint = false; // Whether this point was a control point on the curve
    }
}
//setTimeout(() => Vertex2D.POOL.enableDebug(10000), 20000);

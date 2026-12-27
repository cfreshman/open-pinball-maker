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
import { FLT_MIN } from '../vpt/mesh';
import { f4 } from './float';
import { Vertex2D } from './vertex2d';
export class Vertex3D {
    constructor(x, y, z) {
        this.isVector2 = false;
        this.isVector3 = true;
        this.x = x || 0;
        this.y = y || 0;
        this.z = z || 0;
    }
    set x(_x) { this._x = f4(_x); }
    set y(_y) { this._y = f4(_y); }
    set z(_z) { this._z = f4(_z); }
    get x() { return this._x; }
    get y() { return this._y; }
    get z() { return this._z; }
    static get(buffer) {
        const v3 = new Vertex3D();
        v3.x = buffer.readFloatLE(0);
        v3.y = buffer.readFloatLE(4);
        if (buffer.length >= 12) {
            v3.z = buffer.readFloatLE(8);
        }
        return v3;
    }
    static from(data) {
        return Object.assign(new Vertex3D(), data);
    }
    static claim(x, y, z) {
        return Vertex3D.POOL.get().set(x || 0, y || 0, z || 0);
    }
    static release(...vertices) {
        for (const vertex of vertices) {
            Vertex3D.POOL.release(vertex);
        }
    }
    static reset(v) {
        v.set(0, 0, 0);
    }
    set(xOrV, y, z) {
        if (typeof xOrV === 'number') {
            this.x = xOrV;
            this.y = y;
            this.z = z || 0;
        }
        else {
            this.x = xOrV.x;
            this.y = xOrV.y;
            this.z = xOrV.z;
        }
        return this;
    }
    setAndRelease(v) {
        this.x = v.x;
        this.y = v.y;
        this.z = v.z;
        Vertex3D.release(v);
        return this;
    }
    clone(recycle = false) {
        if (recycle) {
            return Vertex3D.POOL.get().set(this._x, this._y, this._z);
        }
        return new Vertex3D(this._x, this._y, this._z);
    }
    normalize() {
        return this.divideScalar(this.length() || 1);
    }
    normalizeSafe() {
        if (!this.isZero()) {
            this.normalize();
        }
    }
    length() {
        return f4(Math.sqrt(f4(f4(f4(this.x * this.x) + f4(this.y * this.y)) + f4(this.z * this.z))));
    }
    lengthSq() {
        return f4(f4(this.x * this.x) + f4(this.y * this.y)) + f4(this.z * this.z);
    }
    divideScalar(scalar) {
        return this.multiplyScalar(f4(1 / scalar));
    }
    multiplyScalar(scalar) {
        this.x *= f4(scalar);
        this.y *= f4(scalar);
        this.z *= f4(scalar);
        return this;
    }
    applyMatrix2D(matrix) {
        const x = matrix.matrix[0][0] * this.x + matrix.matrix[0][1] * this.y + matrix.matrix[0][2] * this.z;
        const y = matrix.matrix[1][0] * this.x + matrix.matrix[1][1] * this.y + matrix.matrix[1][2] * this.z;
        const z = matrix.matrix[2][0] * this.x + matrix.matrix[2][1] * this.y + matrix.matrix[2][2] * this.z;
        this.x = x;
        this.y = y;
        this.z = z;
        return this;
    }
    dot(v) {
        return f4(f4(this.x * v.x) + f4(this.y * v.y)) + f4(this.z * v.z);
    }
    dotAndRelease(v) {
        const dot = this.dot(v);
        Vertex3D.release(v);
        return dot;
    }
    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        this.z -= v.z;
        return this;
    }
    subAndRelease(v) {
        this.sub(v);
        Vertex3D.release(v);
        return this;
    }
    add(v) {
        this.x += v.x;
        this.y += v.y;
        this.z += v.z;
        return this;
    }
    addAndRelease(v) {
        this.add(v);
        Vertex3D.release(v);
        return this;
    }
    cross(v) {
        return this.crossVectors(this, v);
    }
    crossVectors(a, b) {
        const ax = a.x;
        const ay = a.y;
        const az = a.z;
        const bx = b.x;
        const by = b.y;
        const bz = b.z;
        this.x = f4(ay * bz) - f4(az * by);
        this.y = f4(az * bx) - f4(ax * bz);
        this.z = f4(ax * by) - f4(ay * bx);
        return this;
    }
    xy() {
        return new Vertex2D(this.x, this.y);
    }
    setZero() {
        return this.set(0, 0, 0);
    }
    isZero() {
        return Math.abs(this.x) < FLT_MIN && Math.abs(this.y) < FLT_MIN && Math.abs(this.z) < FLT_MIN;
    }
    equals(v) {
        return v.x === this.x && v.y === this.y && v.z === this.z;
    }
    static crossProduct(pv1, pv2, recycle = false) {
        return recycle
            ? Vertex3D.claim(pv1.y * pv2.z - pv1.z * pv2.y, pv1.z * pv2.x - pv1.x * pv2.z, pv1.x * pv2.y - pv1.y * pv2.x)
            : new Vertex3D(pv1.y * pv2.z - pv1.z * pv2.y, pv1.z * pv2.x - pv1.x * pv2.z, pv1.x * pv2.y - pv1.y * pv2.x);
    }
    static crossZ(rz, v, recycle = false) {
        return recycle
            ? Vertex3D.claim(-rz * v.y, rz * v.x, 0)
            : new Vertex3D(-rz * v.y, rz * v.x, 0);
    }
    static getRotatedAxis(angle, axis, temp) {
        const u = axis.clone(true).normalize();
        const sinAngle = f4(Math.sin(f4(f4(Math.PI / 180.0) * angle)));
        const cosAngle = f4(Math.cos(f4(f4(Math.PI / 180.0) * angle)));
        const oneMinusCosAngle = f4(1.0 - cosAngle);
        const rotMatrixRow0 = new Vertex3D();
        const rotMatrixRow1 = new Vertex3D();
        const rotMatrixRow2 = new Vertex3D();
        rotMatrixRow0.x = f4(u.x * u.x) + f4(cosAngle * f4(1.0 - f4(u.x * u.x)));
        rotMatrixRow0.y = f4(f4(u.x * u.y) * oneMinusCosAngle) - f4(sinAngle * u.z);
        rotMatrixRow0.z = f4(f4(u.x * u.z) * oneMinusCosAngle) + f4(sinAngle * u.y);
        rotMatrixRow1.x = f4(f4(u.x * u.y) * oneMinusCosAngle) + f4(sinAngle * u.z);
        rotMatrixRow1.y = f4(u.y * u.y) + f4(cosAngle * (1.0 - f4(u.y * u.y)));
        rotMatrixRow1.z = f4(f4(u.y * u.z) * oneMinusCosAngle) - f4(sinAngle * u.x);
        rotMatrixRow2.x = f4(f4(u.x * u.z) * oneMinusCosAngle) - f4(sinAngle * u.y);
        rotMatrixRow2.y = f4(f4(u.y * u.z) * oneMinusCosAngle) + f4(sinAngle * u.x);
        rotMatrixRow2.z = f4(u.z * u.z) + f4(cosAngle * f4(1.0 - f4(u.z * u.z)));
        Vertex3D.release(u);
        return new Vertex3D(temp.dot(rotMatrixRow0), temp.dot(rotMatrixRow1), temp.dot(rotMatrixRow2));
    }
    multiplyMatrix(matrix) {
        // Transform it through the current matrix set
        const xp = f4(f4(f4(f4(matrix._11 * this.x) + f4(matrix._21 * this.y)) + f4(matrix._31 * this.z)) + matrix._41);
        const yp = f4(f4(f4(f4(matrix._12 * this.x) + f4(matrix._22 * this.y)) + f4(matrix._32 * this.z)) + matrix._42);
        const zp = f4(f4(f4(f4(matrix._13 * this.x) + f4(matrix._23 * this.y)) + f4(matrix._33 * this.z)) + matrix._43);
        const wp = f4(f4(f4(f4(matrix._14 * this.x) + f4(matrix._24 * this.y)) + f4(matrix._34 * this.z)) + matrix._44);
        const invWp = f4(1.0 / wp);
        return this.set(xp * invWp, yp * invWp, zp * invWp);
    }
    multiplyMatrixNoTranslate(matrix) {
        // Transform it through the current matrix set
        const xp = f4(f4(matrix._11 * this.x) + f4(matrix._21 * this.y)) + f4(matrix._31 * this.z);
        const yp = f4(f4(matrix._12 * this.x) + f4(matrix._22 * this.y)) + f4(matrix._32 * this.z);
        const zp = f4(f4(matrix._13 * this.x) + f4(matrix._23 * this.y)) + f4(matrix._33 * this.z);
        return this.set(xp, yp, zp);
    }
}
Vertex3D.POOL = new Pool(Vertex3D);
export class RenderVertex3D extends Vertex3D {
    constructor(x, y, z) {
        super(x, y, z);
        this.fSmooth = false;
        this.fSlingshot = false;
        this.fControlPoint = false; // Whether this point was a control point on the curve
    }
}

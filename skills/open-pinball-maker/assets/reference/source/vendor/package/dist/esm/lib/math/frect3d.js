import { FLT_MAX } from '../vpt/mesh';
export class FRect3D {
    constructor(left, right, top, bottom, zLow, zHigh) {
        this.left = 0;
        this.top = 0;
        this.right = 0;
        this.bottom = 0;
        this.zlow = 0;
        this.zhigh = 0;
        if (left !== undefined && right !== undefined && top !== undefined && bottom !== undefined && zLow !== undefined && zHigh !== undefined) {
            this.left = left;
            this.right = right;
            this.top = top;
            this.bottom = bottom;
            this.zlow = zLow;
            this.zhigh = zHigh;
        }
        else {
            this.Clear();
        }
    }
    get width() { return Math.abs(this.left - this.right); }
    get height() { return Math.abs(this.top - this.bottom); }
    get depth() { return Math.abs(this.zlow - this.zhigh); }
    Clear() {
        this.left = FLT_MAX;
        this.right = -FLT_MAX;
        this.top = FLT_MAX;
        this.bottom = -FLT_MAX;
        this.zlow = FLT_MAX;
        this.zhigh = -FLT_MAX;
    }
    extend(other) {
        this.left = Math.min(this.left, other.left);
        this.right = Math.max(this.right, other.right);
        this.top = Math.min(this.top, other.top);
        this.bottom = Math.max(this.bottom, other.bottom);
        this.zlow = Math.min(this.zlow, other.zlow);
        this.zhigh = Math.max(this.zhigh, other.zhigh);
    }
    intersectSphere(sphereP, sphereRsqr) {
        let ex = Math.max(this.left - sphereP.x, 0) + Math.max(sphereP.x - this.right, 0);
        let ey = Math.max(this.top - sphereP.y, 0) + Math.max(sphereP.y - this.bottom, 0);
        let ez = Math.max(this.zlow - sphereP.z, 0) + Math.max(sphereP.z - this.zhigh, 0);
        ex *= ex;
        ey *= ey;
        ez *= ez;
        return ex + ey + ez <= sphereRsqr;
    }
    intersectRect(rc) {
        return this.right >= rc.left
            && this.bottom >= rc.top
            && this.left <= rc.right
            && this.top <= rc.bottom
            && this.zlow <= rc.zhigh
            && this.zhigh >= rc.zlow;
    }
}

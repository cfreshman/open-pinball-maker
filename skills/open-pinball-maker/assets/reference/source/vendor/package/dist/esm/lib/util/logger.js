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
/* tslint:disable:no-empty no-console */
export class Logger {
    static logger() {
        return Logger.instance;
    }
    static setLogger(l) {
        Logger.instance = l;
    }
    debug(format, ...param) {
        console.debug.apply(console.log, [format, ...param]);
    }
    error(format, ...param) {
        console.error.apply(console.log, [format, ...param]);
    }
    info(format, ...param) {
        console.log.apply(console.log, [format, ...param]);
    }
    verbose(format, ...param) {
        console.debug.apply(console.log, [format, ...param]);
    }
    warn(format, ...param) {
        console.warn.apply(console.log, [format, ...param]);
    }
    wtf(format, ...param) {
        console.error.apply(console.log, [format, ...param]);
    }
}
Logger.instance = new Logger();
/**
 * The main purpose of this is to indicate in the UI that stuff is being
 * processed.
 *
 * This is currently only used for loading the table, but could be used
 * anywhere. Typically, calling `start` will pop up a progress dialog and
 * show what's going on.
 */
export class Progress {
    /**
     * Get the global instance.
     */
    static progress() {
        return Progress.instance;
    }
    /**
     * Set a new global instance. The default instance, this class,
     * just dumps it to the console.
     * @param p
     */
    static setProgress(p) {
        Progress.instance = p;
    }
    /**
     * Indicate the beginning of a new major operation. This is typically the
     * title of the progress dialog.
     * @param id ID of the operation.
     * @param title Displayed text
     */
    start(id, title) {
        this.currentTitle = title;
    }
    /**
     * Ends a previously started operation. All operation must end, otherwise
     * the progress dialog won't hide!
     * @param id ID of the operation
     */
    end(id) {
    }
    /**
     * Show what's currently going on. This is usually displayed on one line,
     * where the action is left-aligned, and the details, if given, on the
     * right.
     *
     * @param action Text to display on the left
     * @param details Details on the right
     */
    show(action, details) {
        this.currentAction = action;
        this.print(details);
    }
    /**
     * Show a new detail for the current action. This only updates the text
     * on the "right" side.
     * @param details Details on the right
     */
    details(details) {
        this.print(details);
    }
    print(details) {
        logger().error('%s: %s%s', this.currentTitle, this.currentAction, details ? ' (' + details + ')' : '');
    }
}
Progress.instance = new Progress();
export const logger = Logger.logger;
export const progress = Progress.progress;

/* ScrollWheelPicker — dependency-free, accessible vertical picker */
(function (global) {
  "use strict";

  class ScrollWheelPicker {
    constructor(element, options) {
      this.root = typeof element === "string" ? document.querySelector(element) : element;
      if (!this.root) throw new Error("ScrollWheelPicker: container element not found.");

      const config = options || {};
      this.items = [];
      this.itemHeight = Math.max(34, Number(config.itemHeight) || 48);
      this.visibleCount = Math.max(3, Number(config.visibleCount) || 5);
      if (this.visibleCount % 2 === 0) this.visibleCount += 1;
      this.onChange = typeof config.onChange === "function" ? config.onChange : null;
      this.label = config.label || "Select an item";
      this.position = 0;
      this._selectedIndex = -1;
      this._wheelTimer = null;
      this._snapTimer = null;
      this._pointer = null;
      this._ignoreClickUntil = 0;

      this.root.classList.add("swp-root");
      this.root.style.setProperty("--swp-item-height", this.itemHeight + "px");
      this.root.style.setProperty("--swp-visible-count", this.visibleCount);

      this.viewport = document.createElement("div");
      this.viewport.className = "swp-viewport";
      this.viewport.tabIndex = 0;
      this.viewport.setAttribute("role", "listbox");
      this.viewport.setAttribute("aria-label", this.label);

      this.track = document.createElement("div");
      this.track.className = "swp-track";

      this.centerLine = document.createElement("div");
      this.centerLine.className = "swp-center-line";
      this.centerLine.setAttribute("aria-hidden", "true");

      this.topShade = document.createElement("div");
      this.topShade.className = "swp-shade swp-shade-top";
      this.topShade.setAttribute("aria-hidden", "true");

      this.bottomShade = document.createElement("div");
      this.bottomShade.className = "swp-shade swp-shade-bottom";
      this.bottomShade.setAttribute("aria-hidden", "true");

      this.viewport.append(this.track, this.centerLine, this.topShade, this.bottomShade);
      this.root.replaceChildren(this.viewport);

      this._handleWheel = this._handleWheel.bind(this);
      this._handlePointerDown = this._handlePointerDown.bind(this);
      this._handlePointerMove = this._handlePointerMove.bind(this);
      this._handlePointerUp = this._handlePointerUp.bind(this);
      this._handleClick = this._handleClick.bind(this);
      this._handleKeyDown = this._handleKeyDown.bind(this);

      this.viewport.addEventListener("wheel", this._handleWheel, { passive: false });
      this.viewport.addEventListener("pointerdown", this._handlePointerDown);
      this.viewport.addEventListener("pointermove", this._handlePointerMove);
      this.viewport.addEventListener("pointerup", this._handlePointerUp);
      this.viewport.addEventListener("pointercancel", this._handlePointerUp);
      this.viewport.addEventListener("lostpointercapture", this._handlePointerUp);
      this.viewport.addEventListener("click", this._handleClick);
      this.viewport.addEventListener("keydown", this._handleKeyDown);

      this.setItems(Array.isArray(config.items) ? config.items : [], {
        value: config.value,
        silent: true
      });
    }

    _normalizeItem(item, index) {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        return {
          label: String(item.label !== undefined ? item.label : item.value),
          value: item.value !== undefined ? item.value : index,
          disabled: Boolean(item.disabled)
        };
      }
      return { label: String(item), value: item, disabled: false };
    }

    _clamp(value) {
      if (!this.items.length) return 0;
      return Math.max(0, Math.min(this.items.length - 1, value));
    }

    _nearestEnabled(index, direction) {
      if (!this.items.length) return 0;
      let next = this._clamp(index);
      if (!this.items[next].disabled) return next;
      const step = direction < 0 ? -1 : 1;
      for (let distance = 1; distance < this.items.length; distance += 1) {
        const a = next + distance * step;
        if (a >= 0 && a < this.items.length && !this.items[a].disabled) return a;
        const b = next - distance * step;
        if (b >= 0 && b < this.items.length && !this.items[b].disabled) return b;
      }
      return next;
    }

    _render() {
      this.track.replaceChildren();
      this.nodes = this.items.map((item, index) => {
        const node = document.createElement("div");
        node.className = "swp-item";
        node.setAttribute("role", "option");
        node.id = "swp-option-" + this._instanceId + "-" + index;
        node.dataset.index = String(index);
        node.textContent = item.label;
        if (item.disabled) {
          node.setAttribute("aria-disabled", "true");
          node.classList.add("is-disabled");
        }
        this.track.appendChild(node);
        return node;
      });
      this.track.style.height = (this.items.length * this.itemHeight) + "px";
    }

    setItems(items, settings) {
      const config = settings || {};
      const previousValue = this.selectedValue;
      this.items = (Array.isArray(items) ? items : []).map((item, i) => this._normalizeItem(item, i));
      if (!this._instanceId) {
        ScrollWheelPicker._nextId = (ScrollWheelPicker._nextId || 0) + 1;
        this._instanceId = ScrollWheelPicker._nextId;
      }
      this._render();

      let index = 0;
      const desired = Object.prototype.hasOwnProperty.call(config, "value") ? config.value : previousValue;
      const found = this.items.findIndex(item => Object.is(item.value, desired));
      if (found >= 0) index = found;
      index = this._nearestEnabled(index, 1);
      this.position = index;
      this._selectedIndex = index;
      this._updateVisuals(false);
      if (!config.silent && config.notify !== false) this._emitChange(index);
      return this;
    }

    _updateVisuals(animate) {
      if (!this.viewport || !this.track) return;
      this.root.classList.toggle("is-dragging", Boolean(this._pointer));
      this.root.classList.toggle("is-empty", this.items.length === 0);
      this.track.style.transition = animate === false || this._pointer ? "none" : "";
      const y = this.viewport.clientHeight / 2 - (this.position * this.itemHeight + this.itemHeight / 2);
      this.track.style.transform = "translate3d(0," + y + "px,0)";

      const active = this._nearestEnabled(Math.round(this.position), 1);
      this.nodes.forEach((node, index) => {
        const distance = index - this.position;
        const absolute = Math.abs(distance);
        const opacity = Math.max(0.08, 1 - absolute * 0.245);
        const scale = Math.max(0.72, 1 - absolute * 0.075);
        const rotation = Math.max(-32, Math.min(32, distance * -10.5));
        node.style.opacity = itemDisabledOpacity(this.items[index], opacity);
        node.style.setProperty("--swp-distance", distance.toFixed(3));
        node.style.setProperty("--swp-scale", scale.toFixed(3));
        node.style.setProperty("--swp-rotation", rotation.toFixed(2) + "deg");
        node.style.zIndex = String(100 - Math.round(absolute * 10));
        node.classList.toggle("is-selected", index === active);
        node.setAttribute("aria-selected", index === active ? "true" : "false");
      });

      if (this.items.length) {
        this.viewport.setAttribute("aria-activedescendant", this.nodes[active].id);
      } else {
        this.viewport.removeAttribute("aria-activedescendant");
      }
      this.root.classList.toggle("has-selection", this.items.length > 0);
    }

    _updatePosition(next, notify) {
      if (!this.items.length) return;
      const direction = next < this.position ? -1 : 1;
      this.position = Math.max(0, Math.min(this.items.length - 1, next));
      this._updateVisuals(true);
      const nextIndex = this._nearestEnabled(Math.round(this.position), direction);
      if (nextIndex !== this._selectedIndex) {
        this._selectedIndex = nextIndex;
        if (notify !== false) this._emitChange(nextIndex);
      }
    }

    _emitChange(index) {
      if (!this.items[index]) return;
      const item = this.items[index];
      const detail = { value: item.value, item: item, index: index };
      this.root.dispatchEvent(new CustomEvent("scrollwheelchange", {
        bubbles: true,
        detail: detail
      }));
      if (this.onChange) this.onChange(item.value);
    }

    _snap() {
      if (!this.items.length) return;
      this.position = this._nearestEnabled(Math.round(this.position), this.position < this._selectedIndex ? -1 : 1);
      this._updatePosition(this.position, true);
      this.root.classList.add("is-snapping");
      window.clearTimeout(this._snapTimer);
      this._snapTimer = window.setTimeout(() => {
        this.root.classList.remove("is-snapping");
      }, 340);
    }

    _handleWheel(event) {
      if (!this.items.length) return;
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * this.itemHeight : event.deltaY;
      this._updatePosition(this.position + delta / this.itemHeight * 0.72, true);
      window.clearTimeout(this._wheelTimer);
      this._wheelTimer = window.setTimeout(() => this._snap(), 105);
    }

    _handlePointerDown(event) {
      if (!this.items.length || (event.pointerType === "mouse" && event.button !== 0)) return;
      if (event.target.closest(".swp-item") && this._wheelTimer) {
        window.clearTimeout(this._wheelTimer);
        this._wheelTimer = null;
      }
      this._pointer = {
        id: event.pointerId,
        startY: event.clientY,
        startPosition: this.position,
        moved: false
      };
      this.viewport.classList.add("is-grabbing");
      this.viewport.setPointerCapture(event.pointerId);
      this._updateVisuals(false);
    }

    _handlePointerMove(event) {
      if (!this._pointer || event.pointerId !== this._pointer.id) return;
      const dy = event.clientY - this._pointer.startY;
      if (Math.abs(dy) > 4) this._pointer.moved = true;
      const next = this._pointer.startPosition - dy / this.itemHeight;
      this._updatePosition(next, true);
      event.preventDefault();
    }

    _handlePointerUp(event) {
      if (!this._pointer || (event.pointerId !== undefined && event.pointerId !== this._pointer.id)) return;
      const moved = this._pointer.moved;
      this._pointer = null;
      this.viewport.classList.remove("is-grabbing");
      if (moved) this._ignoreClickUntil = Date.now() + 180;
      this._updateVisuals(true);
      this._snap();
    }

    _handleClick(event) {
      if (Date.now() < this._ignoreClickUntil) return;
      const itemNode = event.target.closest(".swp-item");
      if (!itemNode || !this.viewport.contains(itemNode)) return;
      const index = Number(itemNode.dataset.index);
      if (!Number.isInteger(index) || !this.items[index] || this.items[index].disabled) return;
      this._updatePosition(index, true);
    }

    _handleKeyDown(event) {
      if (!this.items.length) return;
      let next = this._selectedIndex;
      if (event.key === "ArrowDown") next += 1;
      else if (event.key === "ArrowUp") next -= 1;
      else if (event.key === "PageDown") next += this.visibleCount - 1;
      else if (event.key === "PageUp") next -= this.visibleCount - 1;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = this.items.length - 1;
      else return;
      event.preventDefault();
      next = this._nearestEnabled(this._clamp(next), next - this._selectedIndex);
      this._updatePosition(next, true);
      this._snap();
    }

    get selectedIndex() {
      return this._selectedIndex;
    }

    get selectedItem() {
      return this.items[this._selectedIndex] || null;
    }

    get selectedValue() {
      return this.selectedItem ? this.selectedItem.value : undefined;
    }

    setValue(value, settings) {
      const config = settings || {};
      const index = this.items.findIndex(item => Object.is(item.value, value));
      if (index < 0) return false;
      this.position = index;
      const oldIndex = this._selectedIndex;
      this._updatePosition(index, config.notify !== false);
      if (config.notify === false) this._selectedIndex = index;
      this._updateVisuals(true);
      if (oldIndex === index) return true;
      return true;
    }

    destroy() {
      window.clearTimeout(this._wheelTimer);
      window.clearTimeout(this._snapTimer);
      this.viewport.removeEventListener("wheel", this._handleWheel);
      this.viewport.removeEventListener("pointerdown", this._handlePointerDown);
      this.viewport.removeEventListener("pointermove", this._handlePointerMove);
      this.viewport.removeEventListener("pointerup", this._handlePointerUp);
      this.viewport.removeEventListener("pointercancel", this._handlePointerUp);
      this.viewport.removeEventListener("lostpointercapture", this._handlePointerUp);
      this.viewport.removeEventListener("click", this._handleClick);
      this.viewport.removeEventListener("keydown", this._handleKeyDown);
      this.root.classList.remove("swp-root", "is-dragging", "is-snapping", "is-empty", "has-selection");
      this.root.replaceChildren();
    }
  }

  function itemDisabledOpacity(item, opacity) {
    return item.disabled ? Math.min(opacity, 0.24) : opacity;
  }

  global.ScrollWheelPicker = ScrollWheelPicker;
})(window);

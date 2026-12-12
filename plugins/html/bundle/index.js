(function () {
	'use strict';

	var DEV = false;

	var is_array = Array.isArray;
	var index_of = Array.prototype.indexOf;
	var includes = Array.prototype.includes;
	var array_from = Array.from;
	var define_property = Object.defineProperty;
	var get_descriptor = Object.getOwnPropertyDescriptor;
	var get_descriptors = Object.getOwnPropertyDescriptors;
	var object_prototype = Object.prototype;
	var array_prototype = Array.prototype;
	var get_prototype_of = Object.getPrototypeOf;
	var is_extensible = Object.isExtensible;
	const noop = () => {};
	function run_all(arr) {
		for (var i = 0; i < arr.length; i++) {
			arr[i]();
		}
	}
	function deferred() {
		var resolve;
		var reject;
		var promise = new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		});
		return { promise, resolve, reject };
	}
	function to_array(value, n) {
		if (Array.isArray(value)) {
			return value;
		}
		if (!(Symbol.iterator in value)) {
			return Array.from(value);
		}
		const array = [];
		for (const element of value) {
			array.push(element);
			if (array.length === n) break;
		}
		return array;
	}

	const DERIVED = 1 << 1;
	const EFFECT = 1 << 2;
	const RENDER_EFFECT = 1 << 3;
	const MANAGED_EFFECT = 1 << 24;
	const BLOCK_EFFECT = 1 << 4;
	const BRANCH_EFFECT = 1 << 5;
	const ROOT_EFFECT = 1 << 6;
	const BOUNDARY_EFFECT = 1 << 7;
	const PAUSED = 1 << 8;
	const CONNECTED = 1 << 9;
	const CLEAN = 1 << 10;
	const DIRTY = 1 << 11;
	const MAYBE_DIRTY = 1 << 12;
	const INERT = 1 << 13;
	const DESTROYED = 1 << 14;
	const REACTION_RAN = 1 << 15;
	const DESTROYING = 1 << 25;
	const EFFECT_TRANSPARENT = 1 << 16;
	const EAGER_EFFECT = 1 << 17;
	const HEAD_EFFECT = 1 << 18;
	const EFFECT_PRESERVED = 1 << 19;
	const USER_EFFECT = 1 << 20;
	const EFFECT_OFFSCREEN = 1 << 25;
	const WAS_MARKED = 1 << 16;
	const REACTION_IS_UPDATING = 1 << 21;
	const ASYNC = 1 << 22;
	const ERROR_VALUE = 1 << 23;
	const STATE_SYMBOL = Symbol('$state');
	const COMPONENT_SYMBOL = Symbol('component');
	const LEGACY_PROPS = Symbol('legacy props');
	const LOADING_ATTR_SYMBOL = Symbol('');
	const ATTRIBUTES_CACHE = Symbol('attributes');
	const CLASS_CACHE = Symbol('class');
	const STYLE_CACHE = Symbol('style');
	const TEXT_CACHE = Symbol('text');
	const FORM_RESET_HANDLER = Symbol('form reset');
	const STALE_REACTION = new (class StaleReactionError extends Error {
		name = 'StaleReactionError';
		message = 'The reaction that called `getAbortSignal()` was re-run or destroyed';
	})();
	const IS_XHTML =
		!!globalThis.document?.contentType &&
		 globalThis.document.contentType.includes('xml');

	const EACH_ITEM_REACTIVE = 1;
	const EACH_INDEX_REACTIVE = 1 << 1;
	const EACH_IS_CONTROLLED = 1 << 2;
	const EACH_IS_ANIMATED = 1 << 3;
	const EACH_ITEM_IMMUTABLE = 1 << 4;
	const PROPS_IS_IMMUTABLE = 1;
	const PROPS_IS_RUNES = 1 << 1;
	const PROPS_IS_UPDATED = 1 << 2;
	const PROPS_IS_BINDABLE = 1 << 3;
	const PROPS_IS_LAZY_INITIAL = 1 << 4;
	const TEMPLATE_FRAGMENT = 1;
	const TEMPLATE_USE_IMPORT_NODE = 1 << 1;
	const UNINITIALIZED = Symbol('uninitialized');
	const NAMESPACE_HTML = 'http://www.w3.org/1999/xhtml';
	const NAMESPACE_SVG = 'http://www.w3.org/2000/svg';
	const NAMESPACE_MATHML = 'http://www.w3.org/1998/Math/MathML';
	const ATTACHMENT_KEY = '@attach';

	function derived_inert() {
		{
			console.warn(`https://svelte.dev/e/derived_inert`);
		}
	}
	function select_multiple_invalid_value() {
		{
			console.warn(`https://svelte.dev/e/select_multiple_invalid_value`);
		}
	}
	function svelte_boundary_reset_noop() {
		{
			console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
		}
	}

	function equals(value) {
		return value === this.v;
	}
	function safe_not_equal(a, b) {
		return a != a
			? b == b
			: a !== b || (a !== null && typeof a === 'object') || typeof a === 'function';
	}
	function safe_equals(value) {
		return !safe_not_equal(value, this.v);
	}

	function lifecycle_outside_component(name) {
		{
			throw new Error(`https://svelte.dev/e/lifecycle_outside_component`);
		}
	}

	function async_derived_orphan() {
		{
			throw new Error(`https://svelte.dev/e/async_derived_orphan`);
		}
	}
	function each_key_duplicate(a, b, value) {
		{
			throw new Error(`https://svelte.dev/e/each_key_duplicate`);
		}
	}
	function effect_in_teardown(rune) {
		{
			throw new Error(`https://svelte.dev/e/effect_in_teardown`);
		}
	}
	function effect_in_unowned_derived() {
		{
			throw new Error(`https://svelte.dev/e/effect_in_unowned_derived`);
		}
	}
	function effect_orphan(rune) {
		{
			throw new Error(`https://svelte.dev/e/effect_orphan`);
		}
	}
	function effect_update_depth_exceeded() {
		{
			throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
		}
	}
	function props_invalid_value(key) {
		{
			throw new Error(`https://svelte.dev/e/props_invalid_value`);
		}
	}
	function state_descriptors_fixed() {
		{
			throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
		}
	}
	function state_prototype_fixed() {
		{
			throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
		}
	}
	function state_unsafe_mutation() {
		{
			throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
		}
	}
	function svelte_boundary_reset_onerror() {
		{
			throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
		}
	}

	let legacy_mode_flag = false;
	let tracing_mode_flag = false;
	function enable_legacy_mode_flag() {
		legacy_mode_flag = true;
	}

	const empty$1 = [];
	function snapshot(value, skip_warning = false, no_tojson = false) {
		return clone(value, new Map(), '', empty$1, null, no_tojson);
	}
	function clone(value, cloned, path, paths, original = null, no_tojson = false) {
		if (typeof value === 'object' && value !== null) {
			var unwrapped = cloned.get(value);
			if (unwrapped !== undefined) return unwrapped;
			if (value instanceof Map) return  (new Map(value));
			if (value instanceof Set) return  (new Set(value));
			if (is_array(value)) {
				var copy =  (Array(value.length));
				cloned.set(value, copy);
				if (original !== null) {
					cloned.set(original, copy);
				}
				for (var i = 0; i < value.length; i += 1) {
					var element = value[i];
					if (i in value) {
						copy[i] = clone(element, cloned, path, paths, null, no_tojson);
					}
				}
				return copy;
			}
			if (get_prototype_of(value) === object_prototype) {
				copy = {};
				cloned.set(value, copy);
				if (original !== null) {
					cloned.set(original, copy);
				}
				for (var key of Object.keys(value)) {
					copy[key] = clone(
						value[key],
						cloned,
						path,
						paths,
						null,
						no_tojson
					);
				}
				return copy;
			}
			if (value instanceof Date) {
				value.getTime();
				return  (structuredClone(value));
			}
			if (typeof ( (value).toJSON) === 'function' && !no_tojson) {
				return clone(
					 (value).toJSON(),
					cloned,
					path,
					paths,
					value
				);
			}
		}
		if (value instanceof EventTarget) {
			return  (value);
		}
		try {
			return  (structuredClone(value));
		} catch (e) {
			return  (value);
		}
	}

	function get_parent_context(context) {
		let parent = context.p;
		while (parent !== null && parent.c === null) {
			parent = parent.p;
		}
		return parent?.c ?? null;
	}
	function get_or_init_context_map(context, name) {
		if (context === null) {
			lifecycle_outside_component();
		}
		return (context.c ??= new Map(get_parent_context(context) || undefined));
	}

	let component_context = null;
	function set_component_context(context) {
		component_context = context;
	}
	function getContext(key) {
		const context_map = get_or_init_context_map(component_context);
		const result =  (context_map.get(key));
		return result;
	}
	function setContext(key, context) {
		const context_map = get_or_init_context_map(component_context);
		context_map.set(key, context);
		return context;
	}
	function push(props, runes = false, fn) {
		component_context = {
			p: component_context,
			i: false,
			c: null,
			e: null,
			s: props,
			x: null,
			r:  (active_effect),
			l: legacy_mode_flag && !runes ? { s: null, u: null, $: [] } : null
		};
	}
	function pop(component) {
		var context =  (component_context);
		var effects = context.e;
		if (effects !== null) {
			context.e = null;
			for (var fn of effects) {
				create_user_effect(fn);
			}
		}
		if (component !== undefined) {
			context.x = component;
		}
		context.i = true;
		component_context = context.p;
		return mark_as_component(component);
	}
	function mark_as_component(component = {}) {
		define_property(component, COMPONENT_SYMBOL, { value: true });
		return component;
	}
	function is_runes() {
		return !legacy_mode_flag || (component_context !== null && component_context.l === null);
	}

	let micro_tasks = [];
	function run_micro_tasks() {
		var tasks = micro_tasks;
		micro_tasks = [];
		run_all(tasks);
	}
	function queue_micro_task(fn) {
		if (micro_tasks.length === 0 && !is_flushing_sync) {
			var tasks = micro_tasks;
			queueMicrotask(() => {
				if (tasks === micro_tasks) run_micro_tasks();
			});
		}
		micro_tasks.push(fn);
	}
	function flush_tasks() {
		while (micro_tasks.length > 0) {
			run_micro_tasks();
		}
	}

	const STATUS_MASK = -7169;
	function set_signal_status(signal, status) {
		signal.f = (signal.f & STATUS_MASK) | status;
	}
	function update_derived_status(derived) {
		if ((derived.f & CONNECTED) !== 0 || derived.deps === null) {
			set_signal_status(derived, CLEAN);
		} else {
			set_signal_status(derived, MAYBE_DIRTY);
		}
	}

	function clear_marked(deps) {
		if (deps === null) return;
		for (const dep of deps) {
			if ((dep.f & DERIVED) === 0 || (dep.f & WAS_MARKED) === 0) {
				continue;
			}
			dep.f ^= WAS_MARKED;
			clear_marked( (dep).deps);
		}
	}
	function defer_effect(effect, dirty_effects, maybe_dirty_effects) {
		if ((effect.f & DIRTY) !== 0) {
			dirty_effects.add(effect);
		} else if ((effect.f & MAYBE_DIRTY) !== 0) {
			maybe_dirty_effects.add(effect);
		}
		clear_marked(effect.deps);
		set_signal_status(effect, CLEAN);
	}

	let is_store_binding = false;
	function capture_store_binding(fn) {
		var previous_is_store_binding = is_store_binding;
		try {
			is_store_binding = false;
			return [fn(), is_store_binding];
		} finally {
			is_store_binding = previous_is_store_binding;
		}
	}

	function autofocus(dom, value) {
		if (value) {
			const body = document.body;
			dom.autofocus = true;
			queue_micro_task(() => {
				if (document.activeElement === body) {
					dom.focus();
				}
			});
		}
	}
	let listening_to_form_reset = false;
	function add_form_reset_listener() {
		if (!listening_to_form_reset) {
			listening_to_form_reset = true;
			document.addEventListener(
				'reset',
				(evt) => {
					Promise.resolve().then(() => {
						if (!evt.defaultPrevented) {
							for (const e of  (evt.target).elements) {
								 (e)[FORM_RESET_HANDLER]?.();
							}
						}
					});
				},
				{ capture: true }
			);
		}
	}

	function without_reactive_context(fn) {
		var previous_reaction = active_reaction;
		var previous_effect = active_effect;
		set_active_reaction(null);
		set_active_effect(null);
		try {
			return fn();
		} finally {
			set_active_reaction(previous_reaction);
			set_active_effect(previous_effect);
		}
	}
	function listen_to_event_and_reset_event(element, event, handler, on_reset = handler) {
		element.addEventListener(event, () => without_reactive_context(handler));
		const prev =  (element)[FORM_RESET_HANDLER];
		if (prev) {
			 (element)[FORM_RESET_HANDLER] = () => {
				prev();
				on_reset(true);
			};
		} else {
			 (element)[FORM_RESET_HANDLER] = () => on_reset(true);
		}
		add_form_reset_listener();
	}

	function flatten(blockers, sync, async, fn) {
		const d = is_runes() ? derived : derived_safe_equal;
		var pending = blockers.filter((b) => !b.settled);
		var deriveds = sync.map(d);
		if (async.length === 0 && pending.length === 0) {
			fn(deriveds);
			return;
		}
		var parent =  (active_effect);
		var restore = capture();
		var blocker_promise =
			pending.length === 1
				? pending[0].promise
				: pending.length > 1
					? Promise.all(pending.map((b) => b.promise))
					: null;
		function finish(async) {
			if ((parent.f & DESTROYED) !== 0) {
				return;
			}
			restore();
			try {
				fn([...deriveds, ...async]);
			} catch (error) {
				invoke_error_boundary(error, parent);
			}
			unset_context();
		}
		var decrement_pending = increment_pending();
		if (async.length === 0) {
			 (blocker_promise).then(() => finish([])).finally(decrement_pending);
			return;
		}
		function run() {
			Promise.all(async.map((expression) => async_derived(expression)))
				.then(finish)
				.catch((error) => invoke_error_boundary(error, parent))
				.finally(decrement_pending);
		}
		if (blocker_promise) {
			blocker_promise.then(() => {
				restore();
				run();
				unset_context();
			});
		} else {
			run();
		}
	}
	function capture() {
		var previous_effect =  (active_effect);
		var previous_reaction = active_reaction;
		var previous_component_context = component_context;
		var previous_batch =  (current_batch);
		return function restore(activate_batch = true) {
			set_active_effect(previous_effect);
			set_active_reaction(previous_reaction);
			set_component_context(previous_component_context);
			if (activate_batch && (previous_effect.f & DESTROYED) === 0) {
				previous_batch?.activate();
				previous_batch?.apply();
			}
		};
	}
	function unset_context(deactivate_batch = true) {
		set_active_effect(null);
		set_active_reaction(null);
		set_component_context(null);
		if (deactivate_batch) current_batch?.deactivate();
	}
	function increment_pending() {
		var effect =  (active_effect);
		var boundary = effect.b;
		var batch =  (current_batch);
		var blocking = !!boundary?.is_rendered();
		boundary?.update_pending_count(1, batch);
		batch.increment(blocking, effect);
		return () => {
			boundary?.update_pending_count(-1, batch);
			batch.decrement(blocking, effect);
		};
	}

	function derived(fn) {
		var flags = DERIVED | DIRTY;
		if (active_effect !== null) {
			active_effect.f |= EFFECT_PRESERVED;
		}
		const signal = {
			ctx: component_context,
			deps: null,
			effects: null,
			equals,
			f: flags,
			fn,
			reactions: null,
			rv: 0,
			v:  (UNINITIALIZED),
			wv: 0,
			parent: active_effect,
			ac: null
		};
		return signal;
	}
	const OBSOLETE = Symbol('obsolete');
	function async_derived(fn, label, location) {
		let parent =  (active_effect);
		if (parent === null) {
			async_derived_orphan();
		}
		var promise =  ( (undefined));
		var signal = source( (UNINITIALIZED));
		var should_suspend = !active_reaction;
		var deferreds = new Set();
		async_effect(() => {
			var effect =  (active_effect);
			var d = deferred();
			promise = d.promise;
			try {
				Promise.resolve(fn())
					.then(d.resolve, (e) => {
						if (e !== STALE_REACTION) d.reject(e);
					})
					.finally(unset_context);
			} catch (error) {
				d.reject(error);
				unset_context();
			}
			var batch =  (current_batch);
			if (should_suspend) {
				if ((effect.f & REACTION_RAN) !== 0) {
					var decrement_pending = increment_pending();
				}
				if (
					parent.b?.is_rendered()
				) {
					batch.async_deriveds.get(effect)?.reject(OBSOLETE);
				} else {
					for (const d of deferreds.values()) {
						d.reject(OBSOLETE);
					}
				}
				deferreds.add(d);
				batch.async_deriveds.set(effect, d);
			}
			const handler = (value, error = undefined) => {
				decrement_pending?.();
				deferreds.delete(d);
				if (error === OBSOLETE) return;
				batch.activate();
				if (error) {
					signal.f |= ERROR_VALUE;
					internal_set(signal, error);
				} else {
					if ((signal.f & ERROR_VALUE) !== 0) {
						signal.f ^= ERROR_VALUE;
					}
					internal_set(signal, value);
				}
				batch.deactivate();
			};
			d.promise.then(handler, (e) => handler(null, e || 'unknown'));
		});
		teardown(() => {
			for (const d of deferreds) {
				d.reject(OBSOLETE);
			}
		});
		return new Promise((fulfil) => {
			function next(p) {
				function go() {
					if (p === promise) {
						fulfil(signal);
					} else {
						next(promise);
					}
				}
				p.then(go, go);
			}
			next(promise);
		});
	}
	function user_derived(fn) {
		const d = derived(fn);
		push_reaction_value(d);
		return d;
	}
	function derived_safe_equal(fn) {
		const signal = derived(fn);
		signal.equals = safe_equals;
		return signal;
	}
	function destroy_derived_effects(derived) {
		var effects = derived.effects;
		if (effects !== null) {
			derived.effects = null;
			for (var i = 0; i < effects.length; i += 1) {
				destroy_effect( (effects[i]));
			}
		}
	}
	function execute_derived(derived) {
		var value;
		var prev_active_effect = active_effect;
		var parent = derived.parent;
		if (
			!is_destroying_effect &&
			parent !== null &&
			derived.v !== UNINITIALIZED &&
			(parent.f & (DESTROYED | INERT)) !== 0
		) {
			derived_inert();
			return derived.v;
		}
		set_active_effect(parent);
		{
			try {
				derived.f &= ~WAS_MARKED;
				destroy_derived_effects(derived);
				value = update_reaction(derived);
			} finally {
				set_active_effect(prev_active_effect);
			}
		}
		return value;
	}
	function update_derived(derived) {
		var value = execute_derived(derived);
		if (!derived.equals(value)) {
			derived.wv = increment_write_version();
			if (!current_batch?.is_fork || derived.deps === null) {
				if (current_batch !== null) {
					current_batch.capture(derived, value, true);
					previous_batch?.capture(derived, value, true);
				} else {
					derived.v = value;
				}
				if (derived.deps === null) {
					set_signal_status(derived, CLEAN);
					return;
				}
			}
		}
		if (is_destroying_effect) {
			return;
		}
		if (batch_values !== null) {
			if (effect_tracking() || current_batch?.is_fork) {
				batch_values.set(derived, value);
			}
		} else {
			update_derived_status(derived);
		}
	}
	function freeze_derived_effects(derived) {
		if (derived.effects === null) return;
		for (const e of derived.effects) {
			if (e.teardown || e.ac) {
				e.teardown?.();
				if (e.ac !== null) {
					without_reactive_context(() => {
						 (e.ac).abort(STALE_REACTION);
						e.ac = null;
					});
				}
				if (e.fn !== null) e.teardown = noop;
				remove_reactions(e, 0);
				destroy_effect_children(e);
			}
		}
	}
	function unfreeze_derived_effects(derived) {
		if (derived.effects === null) return;
		for (const e of derived.effects) {
			if (e.teardown && e.fn !== null) {
				update_effect(e);
			}
		}
	}

	let first_batch = null;
	let last_batch = null;
	let current_batch = null;
	let previous_batch = null;
	let batch_values = null;
	let last_scheduled_effect = null;
	let is_flushing_sync = false;
	let is_processing = false;
	let collected_effects = null;
	let legacy_updates = null;
	var flush_count = 0;
	var source_stacks = new Set();
	let uid = 1;
	class Batch {
		id = uid++;
		#started = false;
		linked = true;
		#prev = null;
		#next = null;
		async_deriveds = new Map();
		current = new Map();
		previous = new Map();
		#commit_callbacks = new Set();
		#discard_callbacks = new Set();
		#pending = 0;
		#blocking_pending = new Map();
		#deferred = null;
		#roots = [];
		#new_effects = [];
		#dirty_effects = new Set();
		#maybe_dirty_effects = new Set();
		#skipped_branches = new Map();
		#unskipped_branches = new Set();
		is_fork = false;
		#decrement_queued = false;
		constructor() {
			if (last_batch === null) {
				first_batch = last_batch = this;
			} else {
				last_batch.#next = this;
				this.#prev = last_batch;
			}
			last_batch = this;
		}
		#is_deferred() {
			if (this.is_fork) return true;
			for (const effect of this.#blocking_pending.keys()) {
				var e = effect;
				var skipped = false;
				while (e.parent !== null) {
					if (this.#skipped_branches.has(e)) {
						skipped = true;
						break;
					}
					e = e.parent;
				}
				if (!skipped) {
					return true;
				}
			}
			return false;
		}
		skip_effect(effect) {
			if (!this.#skipped_branches.has(effect)) {
				this.#skipped_branches.set(effect, { d: [], m: [] });
			}
			this.#unskipped_branches.delete(effect);
		}
		unskip_effect(effect, callback = (e) => this.schedule(e)) {
			var tracked = this.#skipped_branches.get(effect);
			if (tracked) {
				this.#skipped_branches.delete(effect);
				for (var e of tracked.d) {
					set_signal_status(e, DIRTY);
					callback(e);
				}
				for (e of tracked.m) {
					set_signal_status(e, MAYBE_DIRTY);
					callback(e);
				}
			}
			this.#unskipped_branches.add(effect);
		}
		#process() {
			this.#started = true;
			if (flush_count++ > 1000) {
				this.#unlink();
				infinite_loop_guard();
			}
			for (const e of this.#dirty_effects) {
				this.#maybe_dirty_effects.delete(e);
				set_signal_status(e, DIRTY);
				this.schedule(e);
			}
			for (const e of this.#maybe_dirty_effects) {
				set_signal_status(e, MAYBE_DIRTY);
				this.schedule(e);
			}
			const roots = this.#roots;
			this.#roots = [];
			this.apply();
			var effects = (collected_effects = []);
			var render_effects = [];
			var updates = (legacy_updates = []);
			for (const root of roots) {
				try {
					this.#traverse(root, effects, render_effects);
				} catch (e) {
					reset_all(root);
					if (!this.#is_deferred()) this.discard();
					throw e;
				}
			}
			current_batch = null;
			if (updates.length > 0) {
				var batch = Batch.ensure();
				for (const e of updates) {
					batch.schedule(e);
				}
			}
			collected_effects = null;
			legacy_updates = null;
			if (this.#is_deferred()) {
				this.#defer_effects(render_effects);
				this.#defer_effects(effects);
				for (const [e, t] of this.#skipped_branches) {
					reset_branch(e, t);
				}
				if (updates.length > 0) {
					 ( (current_batch)).#process();
				}
				return;
			}
			const earlier_batch = this.#find_earlier_batch();
			if (earlier_batch) {
				this.#defer_effects(render_effects);
				this.#defer_effects(effects);
				earlier_batch.#merge(this);
				return;
			}
			this.#dirty_effects.clear();
			this.#maybe_dirty_effects.clear();
			for (const fn of this.#commit_callbacks) fn(this);
			this.#commit_callbacks.clear();
			previous_batch = this;
			flush_queued_effects(render_effects);
			flush_queued_effects(effects);
			previous_batch = null;
			this.#deferred?.resolve();
			var next_batch =  ( (current_batch));
			if (this.#pending === 0 && (this.#roots.length === 0 || next_batch !== null)) {
				this.#unlink();
			}
			if (this.#roots.length > 0) {
				if (next_batch !== null) {
					const batch = next_batch;
					batch.#roots.push(...this.#roots.filter((r) => !batch.#roots.includes(r)));
				} else {
					next_batch = this;
				}
			}
			if (next_batch !== null) {
				old_values.clear();
				next_batch.#process();
			}
		}
		#traverse(root, effects, render_effects) {
			root.f ^= CLEAN;
			var effect = root.first;
			while (effect !== null) {
				var flags = effect.f;
				var is_branch = (flags & (BRANCH_EFFECT | ROOT_EFFECT)) !== 0;
				var is_skippable_branch = is_branch && (flags & CLEAN) !== 0;
				var skip = is_skippable_branch || (flags & INERT) !== 0 || this.#skipped_branches.has(effect);
				if (!skip && effect.fn !== null) {
					if (is_branch) {
						effect.f ^= CLEAN;
					} else if ((flags & EFFECT) !== 0) {
						effects.push(effect);
					} else if (is_dirty(effect)) {
						if ((flags & BLOCK_EFFECT) !== 0) this.#maybe_dirty_effects.add(effect);
						update_effect(effect);
					}
					var child = effect.first;
					if (child !== null) {
						effect = child;
						continue;
					}
				}
				while (effect !== null) {
					var next = effect.next;
					if (next !== null) {
						effect = next;
						break;
					}
					effect = effect.parent;
				}
			}
		}
		#find_earlier_batch() {
			var batch = this.#prev;
			while (batch !== null) {
				if (!batch.is_fork) {
					for (const [value, [, is_derived]] of this.current) {
						if (batch.current.has(value) && !is_derived) {
							return batch;
						}
					}
				}
				batch = batch.#prev;
			}
			return null;
		}
		#merge(batch) {
			for (const [source, value] of batch.current) {
				if (!this.previous.has(source) && batch.previous.has(source)) {
					this.previous.set(source, batch.previous.get(source));
				}
				this.current.set(source, value);
			}
			for (const [effect, deferred] of batch.async_deriveds) {
				const d = this.async_deriveds.get(effect);
				if (d) deferred.promise.then(d.resolve).catch(d.reject);
			}
			batch.async_deriveds.clear();
			this.transfer_effects(batch.#dirty_effects, batch.#maybe_dirty_effects);
			const mark = (value) => {
				var reactions = value.reactions;
				if (reactions === null) return;
				if ((value.f & DERIVED) !== 0 && (value.f & (DIRTY | MAYBE_DIRTY)) === 0) {
					return;
				}
				for (const reaction of reactions) {
					var flags = reaction.f;
					if ((flags & DERIVED) !== 0) {
						mark( (reaction));
					} else {
						var effect =  (reaction);
						if (flags & (ASYNC | BLOCK_EFFECT) && !this.async_deriveds.has(effect)) {
							this.#maybe_dirty_effects.delete(effect);
							set_signal_status(effect, DIRTY);
							this.schedule(effect);
						}
					}
				}
			};
			for (const source of this.current.keys()) {
				mark(source);
			}
			this.oncommit(() => batch.discard());
			batch.#unlink();
			current_batch = this;
			this.#process();
		}
		#defer_effects(effects) {
			for (var i = 0; i < effects.length; i += 1) {
				defer_effect(effects[i], this.#dirty_effects, this.#maybe_dirty_effects);
			}
		}
		capture(source, value, is_derived = false) {
			if (source.v !== UNINITIALIZED && !this.previous.has(source)) {
				this.previous.set(source, source.v);
			}
			if ((source.f & ERROR_VALUE) === 0) {
				this.current.set(source, [value, is_derived]);
				batch_values?.set(source, value);
			}
			if (!this.is_fork) {
				source.v = value;
			}
		}
		activate() {
			current_batch = this;
		}
		deactivate() {
			current_batch = null;
			batch_values = null;
		}
		flush() {
			try {
				if (DEV) ;
				is_processing = true;
				current_batch = this;
				this.#process();
			} finally {
				flush_count = 0;
				last_scheduled_effect = null;
				collected_effects = null;
				legacy_updates = null;
				is_processing = false;
				current_batch = null;
				batch_values = null;
				old_values.clear();
			}
		}
		discard() {
			for (const fn of this.#discard_callbacks) fn(this);
			this.#discard_callbacks.clear();
			for (const deferred of this.async_deriveds.values()) {
				deferred.reject(OBSOLETE);
			}
			this.#unlink();
			this.#deferred?.resolve();
		}
		register_created_effect(effect) {
			this.#new_effects.push(effect);
		}
		#commit() {
			for (let batch = first_batch; batch !== null; batch = batch.#next) {
				var is_earlier = batch.id < this.id;
				var sources = [];
				for (const [source, [value, is_derived]] of this.current) {
					if (batch.current.has(source)) {
						var batch_value =  (batch.current.get(source))[0];
						if (is_earlier && value !== batch_value) {
							batch.current.set(source, [value, is_derived]);
						} else {
							continue;
						}
					}
					sources.push(source);
				}
				if (is_earlier) {
					for (const [effect, deferred] of this.async_deriveds) {
						const d = batch.async_deriveds.get(effect);
						if (d) deferred.promise.then(d.resolve).catch(d.reject);
					}
				}
				var current = [...batch.current.keys()].filter(
					(source) => !( (batch.current.get(source))[1])
				);
				if (!batch.#started || current.length === 0) continue;
				var others = current.filter((source) => !this.current.has(source));
				if (others.length === 0) {
					if (is_earlier) {
						batch.discard();
					}
				} else if (sources.length > 0) {
					if (is_earlier) {
						for (const unskipped of this.#unskipped_branches) {
							batch.unskip_effect(unskipped, (e) => {
								if ((e.f & (BLOCK_EFFECT | ASYNC)) !== 0) {
									batch.schedule(e);
								} else {
									batch.#defer_effects([e]);
								}
							});
						}
					}
					batch.activate();
					var marked = new Set();
					var checked = new Map();
					for (var source of sources) {
						mark_effects(source, others, marked, checked);
					}
					checked = new Map();
					var current_unequal = [...batch.current]
						.filter(([c, v1]) => {
							const v2 = this.current.get(c);
							if (!v2) return true;
							return v2[0] !== v1[0] || v2[1] !== v1[1];
						})
						.map(([c]) => c);
					if (current_unequal.length > 0) {
						for (const effect of this.#new_effects) {
							if (
								(effect.f & (DESTROYED | INERT | EAGER_EFFECT)) === 0 &&
								depends_on(effect, current_unequal, checked)
							) {
								if ((effect.f & (ASYNC | BLOCK_EFFECT)) !== 0) {
									set_signal_status(effect, DIRTY);
									batch.schedule(effect);
								} else {
									batch.#dirty_effects.add(effect);
								}
							}
						}
					}
					if (batch.#roots.length > 0 && !batch.#decrement_queued) {
						batch.apply();
						for (var root of batch.#roots) {
							batch.#traverse(root, [], []);
						}
						batch.#roots = [];
					}
					batch.deactivate();
				}
			}
		}
		increment(blocking, effect) {
			this.#pending += 1;
			if (blocking) {
				let blocking_pending_count = this.#blocking_pending.get(effect) ?? 0;
				this.#blocking_pending.set(effect, blocking_pending_count + 1);
			}
		}
		decrement(blocking, effect) {
			this.#pending -= 1;
			if (blocking) {
				let blocking_pending_count = this.#blocking_pending.get(effect) ?? 0;
				if (blocking_pending_count === 1) {
					this.#blocking_pending.delete(effect);
				} else {
					this.#blocking_pending.set(effect, blocking_pending_count - 1);
				}
			}
			if (this.#decrement_queued) return;
			this.#decrement_queued = true;
			queue_micro_task(() => {
				this.#decrement_queued = false;
				if (this.linked) {
					this.flush();
				}
			});
		}
		transfer_effects(dirty_effects, maybe_dirty_effects) {
			for (const e of dirty_effects) {
				this.#dirty_effects.add(e);
			}
			for (const e of maybe_dirty_effects) {
				this.#maybe_dirty_effects.add(e);
			}
			dirty_effects.clear();
			maybe_dirty_effects.clear();
		}
		oncommit(fn) {
			this.#commit_callbacks.add(fn);
		}
		ondiscard(fn) {
			this.#discard_callbacks.add(fn);
		}
		settled() {
			return (this.#deferred ??= deferred()).promise;
		}
		static ensure() {
			if (current_batch === null) {
				const batch = (current_batch = new Batch());
				if (!is_processing && !is_flushing_sync) {
					queue_micro_task(() => {
						if (!batch.#started) {
							batch.flush();
						}
					});
				}
			}
			return current_batch;
		}
		apply() {
			{
				batch_values = null;
				return;
			}
		}
		schedule(effect) {
			last_scheduled_effect = effect;
			if (
				effect.b?.is_pending &&
				(effect.f & (EFFECT | RENDER_EFFECT | MANAGED_EFFECT)) !== 0 &&
				(effect.f & REACTION_RAN) === 0
			) {
				effect.b.defer_effect(effect);
				return;
			}
			var e = effect;
			while (e.parent !== null) {
				e = e.parent;
				var flags = e.f;
				if (collected_effects !== null && e === active_effect) {
					if (
						(active_reaction === null || (active_reaction.f & DERIVED) === 0) &&
						true
					) {
						return;
					}
				}
				if ((flags & (ROOT_EFFECT | BRANCH_EFFECT)) !== 0) {
					if ((flags & CLEAN) === 0) {
						return;
					}
					e.f ^= CLEAN;
				}
			}
			this.#roots.push(e);
		}
		#unlink() {
			if (!this.linked) return;
			var prev = this.#prev;
			var next = this.#next;
			if (prev === null) {
				first_batch = next;
			} else {
				prev.#next = next;
			}
			if (next === null) {
				last_batch = prev;
			} else {
				next.#prev = prev;
			}
			this.linked = false;
		}
	}
	function flushSync(fn) {
		var was_flushing_sync = is_flushing_sync;
		is_flushing_sync = true;
		try {
			var result;
			if (fn) {
				if (current_batch !== null && !current_batch.is_fork) {
					current_batch.flush();
				}
				result = fn();
			}
			while (true) {
				flush_tasks();
				if (current_batch === null) {
					return  (result);
				}
				current_batch.flush();
			}
		} finally {
			is_flushing_sync = was_flushing_sync;
		}
	}
	function infinite_loop_guard() {
		try {
			effect_update_depth_exceeded();
		} catch (error) {
			invoke_error_boundary(error, last_scheduled_effect);
		}
	}
	let eager_block_effects = null;
	function flush_queued_effects(effects) {
		var length = effects.length;
		if (length === 0) return;
		var i = 0;
		while (i < length) {
			var effect = effects[i++];
			if ((effect.f & (DESTROYED | INERT)) === 0 && is_dirty(effect)) {
				eager_block_effects = new Set();
				update_effect(effect);
				if (
					effect.deps === null &&
					effect.first === null &&
					effect.nodes === null &&
					effect.teardown === null &&
					effect.ac === null
				) {
					unlink_effect(effect);
				}
				if (eager_block_effects?.size > 0) {
					old_values.clear();
					for (const e of eager_block_effects) {
						if ((e.f & (DESTROYED | INERT)) !== 0) continue;
						const ordered_effects = [e];
						let ancestor = e.parent;
						while (ancestor !== null) {
							if (eager_block_effects.has(ancestor)) {
								eager_block_effects.delete(ancestor);
								ordered_effects.push(ancestor);
							}
							ancestor = ancestor.parent;
						}
						for (let j = ordered_effects.length - 1; j >= 0; j--) {
							const e = ordered_effects[j];
							if ((e.f & (DESTROYED | INERT)) !== 0) continue;
							update_effect(e);
						}
					}
					eager_block_effects.clear();
				}
			}
		}
		eager_block_effects = null;
	}
	function mark_effects(value, sources, marked, checked) {
		if (marked.has(value)) return;
		marked.add(value);
		if (value.reactions !== null) {
			for (const reaction of value.reactions) {
				const flags = reaction.f;
				if ((flags & DERIVED) !== 0) {
					mark_effects( (reaction), sources, marked, checked);
				} else if (
					(flags & (ASYNC | BLOCK_EFFECT)) !== 0 &&
					(flags & DIRTY) === 0 &&
					depends_on(reaction, sources, checked)
				) {
					set_signal_status(reaction, DIRTY);
					schedule_effect( (reaction));
				}
			}
		}
	}
	function depends_on(reaction, sources, checked) {
		const depends = checked.get(reaction);
		if (depends !== undefined) return depends;
		if (reaction.deps !== null) {
			for (const dep of reaction.deps) {
				if (includes.call(sources, dep)) {
					return true;
				}
				if ((dep.f & DERIVED) !== 0 && depends_on( (dep), sources, checked)) {
					checked.set( (dep), true);
					return true;
				}
			}
		}
		checked.set(reaction, false);
		return false;
	}
	function schedule_effect(effect) {
		 (current_batch).schedule(effect);
	}
	function reset_branch(effect, tracked) {
		if ((effect.f & BRANCH_EFFECT) !== 0 && (effect.f & CLEAN) !== 0) {
			return;
		}
		if ((effect.f & DIRTY) !== 0) {
			tracked.d.push(effect);
		} else if ((effect.f & MAYBE_DIRTY) !== 0) {
			tracked.m.push(effect);
		}
		set_signal_status(effect, CLEAN);
		var e = effect.first;
		while (e !== null) {
			reset_branch(e, tracked);
			e = e.next;
		}
	}
	function reset_all(effect) {
		set_signal_status(effect, CLEAN);
		var e = effect.first;
		while (e !== null) {
			reset_all(e);
			e = e.next;
		}
	}

	let eager_effects = new Set();
	const old_values = new Map();
	let eager_effects_deferred = false;
	function source(v, stack) {
		var signal = {
			f: 0,
			v,
			reactions: null,
			equals,
			rv: 0,
			wv: 0
		};
		return signal;
	}
	function state(v, stack) {
		const s = source(v);
		push_reaction_value(s);
		return s;
	}
	function mutable_source(initial_value, immutable = false, trackable = true) {
		const s = source(initial_value);
		if (!immutable) {
			s.equals = safe_equals;
		}
		if (legacy_mode_flag && trackable && component_context !== null && component_context.l !== null) {
			(component_context.l.s ??= []).push(s);
		}
		return s;
	}
	function set(source, value, should_proxy = false) {
		if (
			active_reaction !== null &&
			(!untracking || (active_reaction.f & EAGER_EFFECT) !== 0) &&
			is_runes() &&
			(active_reaction.f & (DERIVED | BLOCK_EFFECT | ASYNC | EAGER_EFFECT)) !== 0 &&
			(current_sources === null || !current_sources.has(source))
		) {
			state_unsafe_mutation();
		}
		let new_value = should_proxy ? proxy(value) : value;
		return internal_set(source, new_value, legacy_updates);
	}
	function internal_set(source, value, updated_during_traversal = null) {
		if (!source.equals(value)) {
			if (is_destroying_effect) {
				old_values.set(source, value);
			} else if (!old_values.has(source)) {
				old_values.set(source, source.v);
			}
			var batch = Batch.ensure();
			batch.capture(source, value);
			if ((source.f & DERIVED) !== 0) {
				const derived =  (source);
				if ((source.f & DIRTY) !== 0) {
					execute_derived(derived);
				}
				if (batch_values === null) {
					update_derived_status(derived);
				}
			}
			source.wv = increment_write_version();
			mark_reactions(source, DIRTY, updated_during_traversal);
			if (
				is_runes() &&
				active_effect !== null &&
				(active_effect.f & CLEAN) !== 0 &&
				(active_effect.f & (BRANCH_EFFECT | ROOT_EFFECT)) === 0
			) {
				if (untracked_writes === null) {
					set_untracked_writes([source]);
				} else {
					untracked_writes.push(source);
				}
			}
			if (!batch.is_fork && eager_effects.size > 0 && !eager_effects_deferred) {
				flush_eager_effects();
			}
		}
		return value;
	}
	function flush_eager_effects() {
		eager_effects_deferred = false;
		for (const effect of eager_effects) {
			if ((effect.f & CLEAN) !== 0) {
				set_signal_status(effect, MAYBE_DIRTY);
			}
			let dirty;
			try {
				dirty = is_dirty(effect);
			} catch {
				dirty = true;
			}
			if (dirty) {
				update_effect(effect);
			}
		}
		eager_effects.clear();
	}
	function increment(source) {
		set(source, source.v + 1);
	}
	function mark_reactions(signal, status, updated_during_traversal) {
		var reactions = signal.reactions;
		if (reactions === null) return;
		var runes = is_runes();
		var length = reactions.length;
		for (var i = 0; i < length; i++) {
			var reaction = reactions[i];
			var flags = reaction.f;
			if (!runes && reaction === active_effect) continue;
			var not_dirty = (flags & DIRTY) === 0;
			if (not_dirty) {
				set_signal_status(reaction, status);
			}
			if ((flags & EAGER_EFFECT) !== 0) {
				eager_effects.add( (reaction));
			} else if ((flags & DERIVED) !== 0) {
				var derived =  (reaction);
				batch_values?.delete(derived);
				if ((flags & WAS_MARKED) === 0) {
					if (
						flags & CONNECTED &&
						(active_effect === null || (active_effect.f & REACTION_IS_UPDATING) === 0)
					) {
						reaction.f |= WAS_MARKED;
					}
					mark_reactions(derived, MAYBE_DIRTY, updated_during_traversal);
				}
			} else if (not_dirty) {
				var effect =  (reaction);
				if ((flags & BLOCK_EFFECT) !== 0 && eager_block_effects !== null) {
					eager_block_effects.add(effect);
				}
				if (updated_during_traversal !== null) {
					updated_during_traversal.push(effect);
				} else {
					schedule_effect(effect);
				}
			}
		}
	}

	function proxy(value) {
		if (
			typeof value !== 'object' ||
			value === null ||
			STATE_SYMBOL in value ||
			COMPONENT_SYMBOL in value
		) {
			return value;
		}
		const prototype = get_prototype_of(value);
		if (prototype !== object_prototype && prototype !== array_prototype) {
			return value;
		}
		var sources = new Map();
		var is_proxied_array = is_array(value);
		var version = state(0);
		var parent_version = update_version;
		var with_parent = (fn) => {
			if (update_version === parent_version) {
				return fn();
			}
			var reaction = active_reaction;
			var version = update_version;
			set_active_reaction(null);
			set_update_version(parent_version);
			var result = fn();
			set_active_reaction(reaction);
			set_update_version(version);
			return result;
		};
		if (is_proxied_array) {
			sources.set('length', state( (value).length));
		}
		return new Proxy( (value), {
			defineProperty(_, prop, descriptor) {
				if (
					!('value' in descriptor) ||
					descriptor.configurable === false ||
					descriptor.enumerable === false ||
					descriptor.writable === false
				) {
					state_descriptors_fixed();
				}
				var s = sources.get(prop);
				if (s === undefined) {
					with_parent(() => {
						var s = state(descriptor.value);
						sources.set(prop, s);
						return s;
					});
				} else {
					set(s, descriptor.value, true);
				}
				return true;
			},
			deleteProperty(target, prop) {
				var s = sources.get(prop);
				if (s === undefined) {
					if (prop in target) {
						const s = with_parent(() => state(UNINITIALIZED));
						sources.set(prop, s);
						increment(version);
					}
				} else {
					set(s, UNINITIALIZED);
					increment(version);
				}
				return true;
			},
			get(target, prop, receiver) {
				if (prop === STATE_SYMBOL) {
					return value;
				}
				var s = sources.get(prop);
				var exists = prop in target;
				if (s === undefined && (!exists || get_descriptor(target, prop)?.writable)) {
					s = with_parent(() => {
						var p = proxy(exists ? target[prop] : UNINITIALIZED);
						var s = state(p);
						return s;
					});
					sources.set(prop, s);
				}
				if (s !== undefined) {
					var v = get$1(s);
					return v === UNINITIALIZED ? undefined : v;
				}
				return Reflect.get(target, prop, receiver);
			},
			getOwnPropertyDescriptor(target, prop) {
				var descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
				if (descriptor && 'value' in descriptor) {
					var s = sources.get(prop);
					if (s) descriptor.value = get$1(s);
				} else if (descriptor === undefined) {
					var source = sources.get(prop);
					var value = source?.v;
					if (source !== undefined && value !== UNINITIALIZED) {
						return {
							enumerable: true,
							configurable: true,
							value,
							writable: true
						};
					}
				}
				return descriptor;
			},
			has(target, prop) {
				if (prop === STATE_SYMBOL) {
					return true;
				}
				var s = sources.get(prop);
				var has = (s !== undefined && s.v !== UNINITIALIZED) || Reflect.has(target, prop);
				if (
					s !== undefined ||
					(active_effect !== null && (!has || get_descriptor(target, prop)?.writable))
				) {
					if (s === undefined) {
						s = with_parent(() => {
							var p = has ? proxy(target[prop]) : UNINITIALIZED;
							var s = state(p);
							return s;
						});
						sources.set(prop, s);
					}
					var value = get$1(s);
					if (value === UNINITIALIZED) {
						return false;
					}
				}
				return has;
			},
			set(target, prop, value, receiver) {
				var s = sources.get(prop);
				var has = prop in target;
				if (is_proxied_array && prop === 'length') {
					for (var i = value; i <  (s).v; i += 1) {
						var other_s = sources.get(i + '');
						if (other_s !== undefined) {
							set(other_s, UNINITIALIZED);
						} else if (i in target) {
							other_s = with_parent(() => state(UNINITIALIZED));
							sources.set(i + '', other_s);
						}
					}
				}
				if (s === undefined) {
					if (!has || get_descriptor(target, prop)?.writable) {
						s = with_parent(() => state(undefined));
						set(s, proxy(value));
						sources.set(prop, s);
					}
				} else {
					has = s.v !== UNINITIALIZED;
					var p = with_parent(() => proxy(value));
					set(s, p);
				}
				var descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
				if (descriptor?.set) {
					descriptor.set.call(receiver, value);
				}
				if (!has) {
					if (is_proxied_array && typeof prop === 'string') {
						var ls =  (sources.get('length'));
						var n = Number(prop);
						if (Number.isInteger(n) && n >= ls.v) {
							set(ls, n + 1);
						}
					}
					increment(version);
				}
				return true;
			},
			ownKeys(target) {
				get$1(version);
				var own_keys = Reflect.ownKeys(target).filter((key) => {
					var source = sources.get(key);
					return source === undefined || source.v !== UNINITIALIZED;
				});
				for (var [key, source] of sources) {
					if (source.v !== UNINITIALIZED && !(key in target)) {
						own_keys.push(key);
					}
				}
				return own_keys;
			},
			setPrototypeOf() {
				state_prototype_fixed();
			}
		});
	}
	function get_proxied_value(value) {
		try {
			if (value !== null && typeof value === 'object' && STATE_SYMBOL in value) {
				return value[STATE_SYMBOL];
			}
		} catch {
		}
		return value;
	}
	function is(a, b) {
		return Object.is(get_proxied_value(a), get_proxied_value(b));
	}

	var $window;
	var $document;
	var is_firefox;
	var first_child_getter;
	var next_sibling_getter;
	function init_operations() {
		if ($window !== undefined) {
			return;
		}
		$window = window;
		$document = document;
		is_firefox = /Firefox/.test(navigator.userAgent);
		var element_prototype = Element.prototype;
		var node_prototype = Node.prototype;
		var text_prototype = Text.prototype;
		first_child_getter = get_descriptor(node_prototype, 'firstChild').get;
		next_sibling_getter = get_descriptor(node_prototype, 'nextSibling').get;
		if (is_extensible(element_prototype)) {
			 (element_prototype)[CLASS_CACHE] = undefined;
			 (element_prototype)[ATTRIBUTES_CACHE] = null;
			 (element_prototype)[STYLE_CACHE] = undefined;
			element_prototype.__e = undefined;
		}
		if (is_extensible(text_prototype)) {
			 (text_prototype)[TEXT_CACHE] = undefined;
		}
	}
	function create_text(value = '') {
		return document.createTextNode(value);
	}
	function get_first_child(node) {
		return  (first_child_getter.call(node));
	}
	function get_next_sibling(node) {
		return  (next_sibling_getter.call(node));
	}
	function child(node, is_text) {
		{
			return get_first_child(node);
		}
	}
	function first_child(node, is_text = false) {
		{
			var first = get_first_child(node);
			if (first instanceof Comment && first.data === '') return get_next_sibling(first);
			return first;
		}
	}
	function only_child(node, is_text = false) {
		{
			return get_first_child(node);
		}
	}
	function sibling(node, count = 1, is_text = false) {
		let next_sibling = node;
		while (count--) {
			next_sibling =  (get_next_sibling(next_sibling));
		}
		{
			return next_sibling;
		}
	}
	function clear_text_content(node) {
		node.textContent = '';
	}
	function should_defer_append() {
		return false;
	}
	function create_element(tag, namespace, is) {
		if (namespace == null || namespace === NAMESPACE_HTML) {
			return  (
				is ? document.createElement(tag, { is }) : document.createElement(tag)
			);
		}
		return  (
			is ? document.createElementNS(namespace, tag, { is }) : document.createElementNS(namespace, tag)
		);
	}

	function handle_error(error) {
		var effect = active_effect;
		if (effect === null) {
			 (active_reaction).f |= ERROR_VALUE;
			return error;
		}
		if ((effect.f & REACTION_RAN) === 0 && (effect.f & EFFECT) === 0) {
			throw error;
		}
		invoke_error_boundary(error, effect);
	}
	function invoke_error_boundary(error, effect) {
		if (effect !== null && (effect.f & DESTROYED) !== 0) {
			return;
		}
		while (effect !== null) {
			if ((effect.f & BOUNDARY_EFFECT) !== 0 && (effect.f & (DESTROYED | DESTROYING)) === 0) {
				if ((effect.f & REACTION_RAN) === 0) {
					throw error;
				}
				try {
					 (effect.b).error(error);
					return;
				} catch (e) {
					error = e;
				}
			}
			effect = effect.parent;
		}
		throw error;
	}

	function validate_effect(rune) {
		if (active_effect === null) {
			if (active_reaction === null) {
				effect_orphan();
			}
			effect_in_unowned_derived();
		}
		if (is_destroying_effect) {
			effect_in_teardown();
		}
	}
	function push_effect(effect, parent_effect) {
		var parent_last = parent_effect.last;
		if (parent_last === null) {
			parent_effect.last = parent_effect.first = effect;
		} else {
			parent_last.next = effect;
			effect.prev = parent_last;
			parent_effect.last = effect;
		}
	}
	function create_effect(type, fn) {
		var parent = active_effect;
		if (parent !== null && (parent.f & INERT) !== 0) {
			type |= INERT;
		}
		var effect = {
			ctx: component_context,
			deps: null,
			nodes: null,
			f: type | DIRTY | CONNECTED,
			first: null,
			fn,
			last: null,
			next: null,
			parent,
			b: parent && parent.b,
			prev: null,
			teardown: null,
			wv: 0,
			ac: null
		};
		current_batch?.register_created_effect(effect);
		var e = effect;
		if ((type & EFFECT) !== 0) {
			if (collected_effects !== null) {
				collected_effects.push(effect);
			} else {
				Batch.ensure().schedule(effect);
			}
		} else if (fn !== null) {
			try {
				update_effect(effect);
			} catch (e) {
				destroy_effect(effect);
				throw e;
			}
			if (
				e.deps === null &&
				e.teardown === null &&
				e.nodes === null &&
				e.first === e.last &&
				(e.f & EFFECT_PRESERVED) === 0
			) {
				e = e.first;
				if ((type & BLOCK_EFFECT) !== 0 && (type & EFFECT_TRANSPARENT) !== 0 && e !== null) {
					e.f |= EFFECT_TRANSPARENT;
				}
			}
		}
		if (e !== null) {
			e.parent = parent;
			if (parent !== null) {
				push_effect(e, parent);
			}
			if (
				active_reaction !== null &&
				(active_reaction.f & DERIVED) !== 0 &&
				(type & ROOT_EFFECT) === 0
			) {
				var derived =  (active_reaction);
				(derived.effects ??= []).push(e);
			}
		}
		return effect;
	}
	function effect_tracking() {
		return active_reaction !== null && !untracking;
	}
	function teardown(fn) {
		const effect = create_effect(RENDER_EFFECT, null);
		set_signal_status(effect, CLEAN);
		effect.teardown = fn;
		return effect;
	}
	function user_effect(fn) {
		validate_effect();
		var flags =  (active_effect).f;
		var defer =
			!active_reaction &&
			(flags & BRANCH_EFFECT) !== 0 &&
			component_context !== null &&
			!component_context.i;
		if (defer) {
			var context =  (component_context);
			(context.e ??= []).push(fn);
		} else {
			return create_user_effect(fn);
		}
	}
	function create_user_effect(fn) {
		return create_effect(EFFECT | USER_EFFECT, fn);
	}
	function effect_root(fn) {
		Batch.ensure();
		const effect = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
		return () => {
			destroy_effect(effect);
		};
	}
	function component_root(fn) {
		Batch.ensure();
		const effect = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
		return (options = {}) => {
			return new Promise((fulfil) => {
				if (options.outro) {
					pause_effect(effect, () => {
						destroy_effect(effect);
						fulfil(undefined);
					});
				} else {
					destroy_effect(effect);
					fulfil(undefined);
				}
			});
		};
	}
	function effect(fn) {
		return create_effect(EFFECT, fn);
	}
	function async_effect(fn) {
		return create_effect(ASYNC | EFFECT_PRESERVED, fn);
	}
	function render_effect(fn, flags = 0) {
		return create_effect(RENDER_EFFECT | flags, fn);
	}
	function template_effect(fn, sync = [], async = [], blockers = []) {
		flatten(blockers, sync, async, (values) => {
			create_effect(RENDER_EFFECT, () => {
				fn(...values.map(get$1));
			});
		});
	}
	function block(fn, flags = 0) {
		var effect = create_effect(BLOCK_EFFECT | flags, fn);
		return effect;
	}
	function managed(fn, flags = 0) {
		var effect = create_effect(MANAGED_EFFECT | flags, fn);
		return effect;
	}
	function branch(fn) {
		return create_effect(BRANCH_EFFECT | EFFECT_PRESERVED, fn);
	}
	function execute_effect_teardown(effect) {
		var teardown = effect.teardown;
		if (teardown !== null) {
			const previously_destroying_effect = is_destroying_effect;
			const previous_reaction = active_reaction;
			set_is_destroying_effect(true);
			set_active_reaction(null);
			try {
				teardown.call(null);
			} catch (error) {
				invoke_error_boundary(error, effect.parent);
			} finally {
				set_is_destroying_effect(previously_destroying_effect);
				set_active_reaction(previous_reaction);
			}
		}
	}
	function destroy_effect_children(signal, remove_dom = false) {
		var effect = signal.first;
		signal.first = signal.last = null;
		while (effect !== null) {
			const controller = effect.ac;
			if (controller !== null) {
				without_reactive_context(() => {
					controller.abort(STALE_REACTION);
				});
			}
			var next = effect.next;
			if ((effect.f & ROOT_EFFECT) !== 0) {
				effect.parent = null;
			} else {
				destroy_effect(effect, remove_dom);
			}
			effect = next;
		}
	}
	function destroy_block_effect_children(signal) {
		var effect = signal.first;
		while (effect !== null) {
			var next = effect.next;
			if ((effect.f & BRANCH_EFFECT) === 0) {
				destroy_effect(effect);
			}
			effect = next;
		}
	}
	function destroy_effect(effect, remove_dom = true) {
		var removed = false;
		if (
			(remove_dom || (effect.f & HEAD_EFFECT) !== 0) &&
			effect.nodes !== null &&
			effect.nodes.end !== null
		) {
			remove_effect_dom(effect.nodes.start,  (effect.nodes.end));
			removed = true;
		}
		effect.f |= DESTROYING;
		destroy_effect_children(effect, remove_dom && !removed);
		remove_reactions(effect, 0);
		var transitions = effect.nodes && effect.nodes.t;
		if (transitions !== null) {
			for (const transition of transitions) {
				transition.stop();
			}
		}
		execute_effect_teardown(effect);
		effect.f ^= DESTROYING;
		effect.f |= DESTROYED;
		var parent = effect.parent;
		if (parent !== null && parent.first !== null) {
			unlink_effect(effect);
		}
		effect.next =
			effect.prev =
			effect.teardown =
			effect.ctx =
			effect.deps =
			effect.fn =
			effect.nodes =
			effect.ac =
			effect.b =
				null;
	}
	function remove_effect_dom(node, end) {
		while (node !== null) {
			var next = node === end ? null : get_next_sibling(node);
			node.remove();
			node = next;
		}
	}
	function unlink_effect(effect) {
		var parent = effect.parent;
		var prev = effect.prev;
		var next = effect.next;
		if (prev !== null) prev.next = next;
		if (next !== null) next.prev = prev;
		if (parent !== null) {
			if (parent.first === effect) parent.first = next;
			if (parent.last === effect) parent.last = prev;
		}
	}
	function pause_effect(effect, callback, destroy = true) {
		var transitions = [];
		effect.f |= PAUSED;
		pause_children(effect, transitions, true);
		var fn = () => {
			if (destroy) destroy_effect(effect);
			if (callback) callback();
		};
		var remaining = transitions.length;
		if (remaining > 0) {
			var check = () => --remaining || fn();
			for (var transition of transitions) {
				transition.out(check);
			}
		} else {
			fn();
		}
	}
	function pause_children(effect, transitions, local) {
		if ((effect.f & INERT) !== 0) return;
		effect.f ^= INERT;
		var t = effect.nodes && effect.nodes.t;
		if (t !== null) {
			for (const transition of t) {
				if (transition.is_global || local) {
					transitions.push(transition);
				}
			}
		}
		var child = effect.first;
		while (child !== null) {
			var sibling = child.next;
			if ((child.f & ROOT_EFFECT) === 0) {
				var transparent =
					(child.f & EFFECT_TRANSPARENT) !== 0 ||
					((child.f & BRANCH_EFFECT) !== 0 && (effect.f & BLOCK_EFFECT) !== 0);
				pause_children(child, transitions, transparent ? local : false);
			}
			child = sibling;
		}
	}
	function resume_effect(effect) {
		effect.f &= ~PAUSED;
		resume_children(effect, true);
	}
	function resume_children(effect, local) {
		if ((effect.f & PAUSED) !== 0) return;
		if ((effect.f & INERT) === 0) return;
		effect.f ^= INERT;
		if ((effect.f & CLEAN) === 0) {
			set_signal_status(effect, DIRTY);
			Batch.ensure().schedule(effect);
		}
		var child = effect.first;
		while (child !== null) {
			var sibling = child.next;
			var transparent = (child.f & EFFECT_TRANSPARENT) !== 0 || (child.f & BRANCH_EFFECT) !== 0;
			resume_children(child, transparent ? local : false);
			child = sibling;
		}
		var t = effect.nodes && effect.nodes.t;
		if (t !== null) {
			for (const transition of t) {
				if (transition.is_global || local) {
					transition.in();
				}
			}
		}
	}
	function move_effect(effect, fragment) {
		if (!effect.nodes) return;
		var node = effect.nodes.start;
		var end = effect.nodes.end;
		while (node !== null) {
			var next = node === end ? null : get_next_sibling(node);
			fragment.append(node);
			node = next;
		}
	}

	let is_updating_effect = false;
	let is_destroying_effect = false;
	function set_is_destroying_effect(value) {
		is_destroying_effect = value;
	}
	let active_reaction = null;
	let untracking = false;
	function set_active_reaction(reaction) {
		active_reaction = reaction;
	}
	let active_effect = null;
	function set_active_effect(effect) {
		active_effect = effect;
	}
	let current_sources = null;
	function push_reaction_value(value) {
		if (active_reaction !== null && (true)) {
			(current_sources ??= new Set()).add(value);
		}
	}
	let new_deps = null;
	let skipped_deps = 0;
	let untracked_writes = null;
	function set_untracked_writes(value) {
		untracked_writes = value;
	}
	let write_version = 1;
	let read_version = 0;
	let update_version = read_version;
	function set_update_version(value) {
		update_version = value;
	}
	function increment_write_version() {
		return ++write_version;
	}
	function is_dirty(reaction) {
		var flags = reaction.f;
		if ((flags & DIRTY) !== 0) {
			return true;
		}
		if (flags & DERIVED) {
			reaction.f &= ~WAS_MARKED;
		}
		if ((flags & MAYBE_DIRTY) !== 0) {
			var dependencies =  (reaction.deps);
			var length = dependencies.length;
			for (var i = 0; i < length; i++) {
				var dependency = dependencies[i];
				if (is_dirty( (dependency))) {
					update_derived( (dependency));
				}
				if (dependency.wv > reaction.wv) {
					return true;
				}
			}
			if (
				(flags & CONNECTED) !== 0 &&
				batch_values === null
			) {
				set_signal_status(reaction, CLEAN);
			}
		}
		return false;
	}
	function schedule_possible_effect_self_invalidation(signal, effect, root = true) {
		var reactions = signal.reactions;
		if (reactions === null) return;
		if (current_sources !== null && current_sources.has(signal)) {
			return;
		}
		for (var i = 0; i < reactions.length; i++) {
			var reaction = reactions[i];
			if ((reaction.f & DERIVED) !== 0) {
				schedule_possible_effect_self_invalidation( (reaction), effect, false);
			} else if (effect === reaction) {
				if (root) {
					set_signal_status(reaction, DIRTY);
				} else if ((reaction.f & CLEAN) !== 0) {
					set_signal_status(reaction, MAYBE_DIRTY);
				}
				schedule_effect( (reaction));
			}
		}
	}
	function update_reaction(reaction) {
		var previous_deps = new_deps;
		var previous_skipped_deps = skipped_deps;
		var previous_untracked_writes = untracked_writes;
		var previous_reaction = active_reaction;
		var previous_sources = current_sources;
		var previous_component_context = component_context;
		var previous_untracking = untracking;
		var previous_update_version = update_version;
		var flags = reaction.f;
		new_deps =  (null);
		skipped_deps = 0;
		untracked_writes = null;
		active_reaction = (flags & (BRANCH_EFFECT | ROOT_EFFECT)) === 0 ? reaction : null;
		current_sources = null;
		set_component_context(reaction.ctx);
		untracking = false;
		update_version = ++read_version;
		if (reaction.ac !== null) {
			without_reactive_context(() => {
				 (reaction.ac).abort(STALE_REACTION);
			});
			reaction.ac = null;
		}
		try {
			reaction.f |= REACTION_IS_UPDATING;
			var fn =  (reaction.fn);
			var result = fn();
			reaction.f |= REACTION_RAN;
			var deps = update_dependencies(reaction);
			if (
				is_runes() &&
				untracked_writes !== null &&
				!untracking &&
				deps !== null &&
				(reaction.f & (DERIVED | MAYBE_DIRTY | DIRTY)) === 0
			) {
				for (var i = 0; i <  (untracked_writes).length; i++) {
					schedule_possible_effect_self_invalidation(
						untracked_writes[i],
						 (reaction)
					);
				}
			}
			if (previous_reaction !== null && previous_reaction !== reaction) {
				read_version++;
				if (previous_reaction.deps !== null) {
					for (let i = 0; i < previous_skipped_deps; i += 1) {
						previous_reaction.deps[i].rv = read_version;
					}
				}
				if (previous_deps !== null) {
					for (const dep of previous_deps) {
						dep.rv = read_version;
					}
				}
				if (untracked_writes !== null) {
					if (previous_untracked_writes === null) {
						previous_untracked_writes = untracked_writes;
					} else {
						previous_untracked_writes.push(... (untracked_writes));
					}
				}
			}
			if ((reaction.f & ERROR_VALUE) !== 0) {
				reaction.f ^= ERROR_VALUE;
			}
			return result;
		} catch (error) {
			update_dependencies(reaction);
			return handle_error(error);
		} finally {
			reaction.f ^= REACTION_IS_UPDATING;
			new_deps = previous_deps;
			skipped_deps = previous_skipped_deps;
			untracked_writes = previous_untracked_writes;
			active_reaction = previous_reaction;
			current_sources = previous_sources;
			set_component_context(previous_component_context);
			untracking = previous_untracking;
			update_version = previous_update_version;
		}
	}
	function update_dependencies(reaction) {
		var deps = reaction.deps;
		var is_fork = current_batch?.is_fork;
		if (new_deps !== null) {
			var i;
			if (!is_fork) {
				remove_reactions(reaction, skipped_deps);
			}
			if (deps !== null && skipped_deps > 0) {
				deps.length = skipped_deps + new_deps.length;
				for (i = 0; i < new_deps.length; i++) {
					deps[skipped_deps + i] = new_deps[i];
				}
			} else {
				reaction.deps = deps = new_deps;
			}
			if (effect_tracking() && (reaction.f & CONNECTED) !== 0) {
				for (i = skipped_deps; i < deps.length; i++) {
					(deps[i].reactions ??= []).push(reaction);
				}
			}
		} else if (!is_fork && deps !== null && skipped_deps < deps.length) {
			remove_reactions(reaction, skipped_deps);
			deps.length = skipped_deps;
		}
		return deps;
	}
	function remove_reaction(signal, dependency) {
		let reactions = dependency.reactions;
		if (reactions !== null) {
			var index = index_of.call(reactions, signal);
			if (index !== -1) {
				var new_length = reactions.length - 1;
				if (new_length === 0) {
					reactions = dependency.reactions = null;
				} else {
					reactions[index] = reactions[new_length];
					reactions.pop();
				}
			}
		}
		if (
			reactions === null &&
			(dependency.f & DERIVED) !== 0 &&
			(new_deps === null || !includes.call(new_deps, dependency))
		) {
			var derived =  (dependency);
			if ((derived.f & CONNECTED) !== 0) {
				derived.f ^= CONNECTED;
				derived.f &= ~WAS_MARKED;
			}
			if (derived.v !== UNINITIALIZED) {
				update_derived_status(derived);
			}
			if (derived.ac !== null) {
				without_reactive_context(() => {
					 (derived.ac).abort(STALE_REACTION);
					derived.ac = null;
					set_signal_status(derived, DIRTY);
				});
			}
			freeze_derived_effects(derived);
			remove_reactions(derived, 0);
		}
	}
	function remove_reactions(signal, start_index) {
		var dependencies = signal.deps;
		if (dependencies === null) return;
		for (var i = start_index; i < dependencies.length; i++) {
			remove_reaction(signal, dependencies[i]);
		}
	}
	function update_effect(effect) {
		var flags = effect.f;
		if ((flags & DESTROYED) !== 0) {
			return;
		}
		set_signal_status(effect, CLEAN);
		var previous_effect = active_effect;
		var was_updating_effect = is_updating_effect;
		active_effect = effect;
		is_updating_effect = (flags & (BRANCH_EFFECT | ROOT_EFFECT)) === 0;
		try {
			if ((flags & (BLOCK_EFFECT | MANAGED_EFFECT)) !== 0) {
				destroy_block_effect_children(effect);
			} else {
				destroy_effect_children(effect);
			}
			execute_effect_teardown(effect);
			var teardown = update_reaction(effect);
			effect.teardown = typeof teardown === 'function' ? teardown : null;
			effect.wv = write_version;
			var dep; if (DEV && tracing_mode_flag && (effect.f & DIRTY) !== 0 && effect.deps !== null) ;
		} finally {
			is_updating_effect = was_updating_effect;
			active_effect = previous_effect;
		}
	}
	async function tick() {
		await Promise.resolve();
		flushSync();
	}
	function get$1(signal) {
		var flags = signal.f;
		var is_derived = (flags & DERIVED) !== 0;
		if (active_reaction !== null && !untracking) {
			var destroyed = active_effect !== null && (active_effect.f & DESTROYED) !== 0;
			if (!destroyed && (current_sources === null || !current_sources.has(signal))) {
				var deps = active_reaction.deps;
				if ((active_reaction.f & REACTION_IS_UPDATING) !== 0) {
					if (signal.rv < read_version) {
						signal.rv = read_version;
						if (new_deps === null && deps !== null && deps[skipped_deps] === signal) {
							skipped_deps++;
						} else if (new_deps === null) {
							new_deps = [signal];
						} else {
							new_deps.push(signal);
						}
					}
				} else {
					active_reaction.deps ??= [];
					if (!includes.call(active_reaction.deps, signal)) {
						active_reaction.deps.push(signal);
					}
					var reactions = signal.reactions;
					if (reactions === null) {
						signal.reactions = [active_reaction];
					} else if (!includes.call(reactions, active_reaction)) {
						reactions.push(active_reaction);
					}
				}
			}
		}
		if (is_destroying_effect && old_values.has(signal)) {
			return old_values.get(signal);
		}
		if (is_derived) {
			var derived =  (signal);
			if (is_destroying_effect) {
				var value = derived.v;
				if (
					((derived.f & CLEAN) === 0 && derived.reactions !== null) ||
					depends_on_old_values(derived)
				) {
					value = execute_derived(derived);
				}
				old_values.set(derived, value);
				return value;
			}
			var should_connect =
				(derived.f & CONNECTED) === 0 &&
				!untracking &&
				active_reaction !== null &&
				(is_updating_effect || (active_reaction.f & CONNECTED) !== 0);
			var is_new = (derived.f & REACTION_RAN) === 0;
			if (is_dirty(derived)) {
				if (should_connect) {
					derived.f |= CONNECTED;
				}
				update_derived(derived);
			}
			if (should_connect && !is_new) {
				unfreeze_derived_effects(derived);
				reconnect(derived);
			}
		}
		if (batch_values?.has(signal)) {
			return batch_values.get(signal);
		}
		if ((signal.f & ERROR_VALUE) !== 0) {
			throw signal.v;
		}
		return signal.v;
	}
	function reconnect(derived) {
		derived.f |= CONNECTED;
		if (derived.deps === null) return;
		for (const dep of derived.deps) {
			(dep.reactions ??= []).push(derived);
			if ((dep.f & DERIVED) !== 0 && (dep.f & CONNECTED) === 0) {
				unfreeze_derived_effects( (dep));
				reconnect( (dep));
			}
		}
	}
	function depends_on_old_values(derived) {
		if (derived.v === UNINITIALIZED) return true;
		if (derived.deps === null) return false;
		for (const dep of derived.deps) {
			if (old_values.has(dep)) {
				return true;
			}
			if ((dep.f & DERIVED) !== 0 && depends_on_old_values( (dep))) {
				return true;
			}
		}
		return false;
	}
	function untrack(fn) {
		var previous_untracking = untracking;
		try {
			untracking = true;
			return fn();
		} finally {
			untracking = previous_untracking;
		}
	}

	function is_capture_event(name) {
		return name.endsWith('capture') && name !== 'gotpointercapture' && name !== 'lostpointercapture';
	}
	const DELEGATED_EVENTS = [
		'beforeinput',
		'click',
		'change',
		'dblclick',
		'contextmenu',
		'focusin',
		'focusout',
		'input',
		'keydown',
		'keyup',
		'mousedown',
		'mousemove',
		'mouseout',
		'mouseover',
		'mouseup',
		'pointerdown',
		'pointermove',
		'pointerout',
		'pointerover',
		'pointerup',
		'touchend',
		'touchmove',
		'touchstart'
	];
	function can_delegate_event(event_name) {
		return DELEGATED_EVENTS.includes(event_name);
	}
	const ATTRIBUTE_ALIASES = {
		formnovalidate: 'formNoValidate',
		ismap: 'isMap',
		nomodule: 'noModule',
		playsinline: 'playsInline',
		readonly: 'readOnly',
		defaultvalue: 'defaultValue',
		defaultchecked: 'defaultChecked',
		srcobject: 'srcObject',
		novalidate: 'noValidate',
		allowfullscreen: 'allowFullscreen',
		disablepictureinpicture: 'disablePictureInPicture',
		disableremoteplayback: 'disableRemotePlayback'
	};
	function normalize_attribute(name) {
		name = name.toLowerCase();
		return ATTRIBUTE_ALIASES[name] ?? name;
	}
	const PASSIVE_EVENTS = ['touchstart', 'touchmove'];
	function is_passive_event(name) {
		return PASSIVE_EVENTS.includes(name);
	}

	const event_symbol = Symbol('events');
	const all_registered_events = new Set();
	const root_event_handles = new Set();
	function create_event(event_name, dom, handler, options = {}) {
		function target_handler( event) {
			if (!options.capture) {
				handle_event_propagation.call(dom, event);
			}
			if (!event.cancelBubble) {
				return without_reactive_context(() => {
					return handler?.call(this, event);
				});
			}
		}
		if (
			event_name.startsWith('pointer') ||
			event_name.startsWith('touch') ||
			event_name === 'wheel'
		) {
			queue_micro_task(() => {
				dom.addEventListener(event_name, target_handler, options);
			});
		} else {
			dom.addEventListener(event_name, target_handler, options);
		}
		return target_handler;
	}
	function event(event_name, dom, handler, capture, passive) {
		var options = { capture, passive };
		var target_handler = create_event(event_name, dom, handler, options);
		if (
			dom === document.body ||
			dom === window ||
			dom === document ||
			dom instanceof HTMLMediaElement
		) {
			teardown(() => {
				dom.removeEventListener(event_name, target_handler, options);
			});
		}
	}
	function delegated(event_name, element, handler) {
		(element[event_symbol] ??= {})[event_name] = handler;
	}
	function delegate(events) {
		for (var i = 0; i < events.length; i++) {
			all_registered_events.add(events[i]);
		}
		for (var fn of root_event_handles) {
			fn(events);
		}
	}
	let last_propagated_event = null;
	let last_propagated_event_clear_scheduled = false;
	function handle_event_propagation(event) {
		var handler_element = this;
		var owner_document =  (handler_element).ownerDocument;
		var event_name = event.type;
		var path = event.composedPath?.() || [];
		var current_target =  (path[0] || event.target);
		last_propagated_event = event;
		if (!last_propagated_event_clear_scheduled) {
			last_propagated_event_clear_scheduled = true;
			setTimeout(() => {
				last_propagated_event_clear_scheduled = false;
				last_propagated_event = null;
			});
		}
		var path_idx = 0;
		var handled_at = last_propagated_event === event && event[event_symbol];
		if (handled_at) {
			var at_idx = path.indexOf(handled_at);
			if (
				at_idx !== -1 &&
				(handler_element === document || handler_element ===  (window))
			) {
				event[event_symbol] = handler_element;
				return;
			}
			var handler_idx = path.indexOf(handler_element);
			if (handler_idx === -1) {
				return;
			}
			if (at_idx <= handler_idx) {
				path_idx = at_idx;
			}
		}
		current_target =  (path[path_idx] || event.target);
		if (current_target === handler_element) return;
		define_property(event, 'currentTarget', {
			configurable: true,
			get() {
				return current_target || owner_document;
			}
		});
		var previous_reaction = active_reaction;
		var previous_effect = active_effect;
		set_active_reaction(null);
		set_active_effect(null);
		try {
			var throw_error;
			var other_errors = [];
			while (current_target !== null) {
				if (current_target === handler_element) break;
				try {
					var delegated = current_target[event_symbol]?.[event_name];
					if (
						delegated != null &&
						(!( (current_target).disabled) ||
							event.target === current_target)
					) {
						delegated.call(current_target, event);
					}
				} catch (error) {
					if (throw_error) {
						other_errors.push(error);
					} else {
						throw_error = error;
					}
				}
				if (event.cancelBubble) break;
				path_idx++;
				current_target = path_idx < path.length ?  (path[path_idx]) : null;
			}
			if (throw_error) {
				for (let error of other_errors) {
					queueMicrotask(() => {
						throw error;
					});
				}
				throw throw_error;
			}
		} finally {
			event[event_symbol] = handler_element;
			delete event.currentTarget;
			set_active_reaction(previous_reaction);
			set_active_effect(previous_effect);
		}
	}

	const policy =
		globalThis?.window?.trustedTypes &&
		 globalThis.window.trustedTypes.createPolicy('svelte-trusted-html', {
			createHTML: (html) => {
				return html;
			}
		});
	function create_trusted_html(html) {
		return  (policy?.createHTML(html) ?? html);
	}
	function create_fragment_from_html(html) {
		var elem = create_element('template');
		elem.innerHTML = create_trusted_html(html.replaceAll('<!>', '<!---->'));
		return elem.content;
	}

	function assign_nodes(start, end) {
		var effect =  (active_effect);
		if (effect.nodes === null) {
			effect.nodes = { start, end, a: null, t: null };
		}
	}
	function from_html(content, flags) {
		var is_fragment = (flags & TEMPLATE_FRAGMENT) !== 0;
		var use_import_node = (flags & TEMPLATE_USE_IMPORT_NODE) !== 0;
		var node;
		var has_start = !content.startsWith('<!>');
		return () => {
			if (node === undefined) {
				node = create_fragment_from_html(has_start ? content : '<!>' + content);
				if (!is_fragment) node =  (get_first_child(node));
			}
			var clone =  (
				use_import_node || is_firefox ? document.importNode(node, true) : node.cloneNode(true)
			);
			if (is_fragment) {
				var start =  (get_first_child(clone));
				var end =  (clone.lastChild);
				assign_nodes(start, end);
			} else {
				assign_nodes(clone, clone);
			}
			return clone;
		};
	}
	function text$1(value = '') {
		{
			var t = create_text(value + '');
			assign_nodes(t, t);
			return t;
		}
	}
	function comment() {
		var frag = document.createDocumentFragment();
		var start = document.createComment('');
		var anchor = create_text();
		frag.append(start, anchor);
		assign_nodes(start, anchor);
		return frag;
	}
	function append(anchor, dom) {
		if (anchor === null) {
			return;
		}
		anchor.before( (dom));
	}

	function createSubscriber(start) {
		let subscribers = 0;
		let version = source(0);
		let stop;
		return () => {
			if (effect_tracking()) {
				get$1(version);
				render_effect(() => {
					if (subscribers === 0) {
						stop = untrack(() => start(() => increment(version)));
					}
					subscribers += 1;
					return () => {
						queue_micro_task(() => {
							subscribers -= 1;
							if (subscribers === 0) {
								stop?.();
								stop = undefined;
								increment(version);
							}
						});
					};
				});
			}
		};
	}

	var flags = EFFECT_TRANSPARENT | EFFECT_PRESERVED;
	function boundary(node, props, children, transform_error) {
		new Boundary(node, props, children, transform_error);
	}
	class Boundary {
		parent;
		is_pending = false;
		transform_error;
		#anchor;
		#hydrate_open = null;
		#props;
		#children;
		#effect;
		#main_effect = null;
		#pending_effect = null;
		#failed_effect = null;
		#offscreen_fragment = null;
		#local_pending_count = 0;
		#pending_count = 0;
		#pending_count_update_queued = false;
		#dirty_effects = new Set();
		#maybe_dirty_effects = new Set();
		#effect_pending = null;
		#effect_pending_subscriber = createSubscriber(() => {
			this.#effect_pending = source(this.#local_pending_count);
			return () => {
				this.#effect_pending = null;
			};
		});
		constructor(node, props, children, transform_error) {
			this.#anchor = node;
			this.#props = props;
			this.#children = (anchor) => {
				var effect =  (active_effect);
				effect.b = this;
				effect.f |= BOUNDARY_EFFECT;
				children(anchor);
			};
			this.parent =  (active_effect).b;
			this.transform_error = transform_error ?? this.parent?.transform_error ?? ((e) => e);
			this.#effect = block(() => {
				{
					this.#render();
				}
			}, flags);
		}
		#hydrate_resolved_content() {
			try {
				this.#main_effect = branch(() => this.#children(this.#anchor));
			} catch (error) {
				this.error(error);
			}
		}
		#hydrate_failed_content(error) {
			const failed = this.#props.failed;
			const { reset, invoke_onerror } = this.#create_reset(error);
			queue_micro_task(invoke_onerror);
			if (!failed) return;
			this.#failed_effect = branch(() => {
				failed(
					this.#anchor,
					() => error,
					() => reset
				);
			});
		}
		#create_reset(error) {
			var did_reset = false;
			var calling_on_error = false;
			const reset = () => {
				if (did_reset) {
					svelte_boundary_reset_noop();
					return;
				}
				did_reset = true;
				if (calling_on_error) {
					svelte_boundary_reset_onerror();
				}
				if (this.#failed_effect !== null) {
					pause_effect(this.#failed_effect, () => {
						this.#failed_effect = null;
					});
				}
				this.#run(() => {
					this.#render();
				});
			};
			const invoke_onerror = () => {
				try {
					calling_on_error = true;
					this.#props.onerror?.(error, reset);
					calling_on_error = false;
				} catch (err) {
					invoke_error_boundary(err, this.#effect && this.#effect.parent);
				}
			};
			return { reset, invoke_onerror };
		}
		#hydrate_pending_content() {
			const pending = this.#props.pending;
			if (!pending) return;
			this.is_pending = true;
			this.#pending_effect = branch(() => pending(this.#anchor));
			queue_micro_task(() => {
				var fragment = (this.#offscreen_fragment = document.createDocumentFragment());
				var anchor = create_text();
				var handled = false;
				fragment.append(anchor);
				this.#main_effect = this.#run(() => {
					try {
						return branch(() => this.#children(anchor));
					} catch (error) {
						try {
							this.error(error);
							handled = true;
						} catch (error) {
							invoke_error_boundary(error, this.#effect.parent);
						}
						return null;
					}
				});
				if (this.#main_effect === null) {
					this.#offscreen_fragment = null;
					if (handled) this.#resolve( (current_batch));
					return;
				}
				if (this.#pending_count === 0) {
					this.#anchor.before(fragment);
					this.#offscreen_fragment = null;
					pause_effect( (this.#pending_effect), () => {
						this.#pending_effect = null;
					});
					this.#resolve( (current_batch));
				}
			});
		}
		#render() {
			try {
				this.is_pending = this.has_pending_snippet();
				this.#pending_count = 0;
				this.#local_pending_count = 0;
				this.#main_effect = branch(() => {
					this.#children(this.#anchor);
				});
				if (this.#pending_count > 0) {
					var fragment = (this.#offscreen_fragment = document.createDocumentFragment());
					move_effect(this.#main_effect, fragment);
					const pending =  (this.#props.pending);
					this.#pending_effect = branch(() => pending(this.#anchor));
				} else {
					this.#resolve( (current_batch));
				}
			} catch (error) {
				this.error(error);
			}
		}
		#resolve(batch) {
			this.is_pending = false;
			batch.transfer_effects(this.#dirty_effects, this.#maybe_dirty_effects);
		}
		defer_effect(effect) {
			defer_effect(effect, this.#dirty_effects, this.#maybe_dirty_effects);
		}
		is_rendered() {
			return !this.is_pending && (!this.parent || this.parent.is_rendered());
		}
		has_pending_snippet() {
			return !!this.#props.pending;
		}
		#run(fn) {
			var previous_effect = active_effect;
			var previous_reaction = active_reaction;
			var previous_ctx = component_context;
			set_active_effect(this.#effect);
			set_active_reaction(this.#effect);
			set_component_context(this.#effect.ctx);
			try {
				Batch.ensure();
				return fn();
			} finally {
				set_active_effect(previous_effect);
				set_active_reaction(previous_reaction);
				set_component_context(previous_ctx);
			}
		}
		#update_pending_count(d, batch) {
			if (!this.has_pending_snippet()) {
				if (this.parent) {
					this.parent.#update_pending_count(d, batch);
				}
				return;
			}
			this.#pending_count += d;
			if (this.#pending_count === 0) {
				this.#resolve(batch);
				if (this.#pending_effect) {
					pause_effect(this.#pending_effect, () => {
						this.#pending_effect = null;
					});
				}
				if (this.#offscreen_fragment) {
					this.#anchor.before(this.#offscreen_fragment);
					this.#offscreen_fragment = null;
				}
			}
		}
		update_pending_count(d, batch) {
			this.#update_pending_count(d, batch);
			this.#local_pending_count += d;
			if (!this.#effect_pending || this.#pending_count_update_queued) return;
			this.#pending_count_update_queued = true;
			queue_micro_task(() => {
				this.#pending_count_update_queued = false;
				if (this.#effect_pending) {
					internal_set(this.#effect_pending, this.#local_pending_count);
				}
			});
		}
		get_effect_pending() {
			this.#effect_pending_subscriber();
			return get$1( (this.#effect_pending));
		}
		error(error) {
			if (!this.#props.onerror && !this.#props.failed) {
				throw error;
			}
			if (current_batch?.is_fork) {
				if (this.#main_effect) current_batch.skip_effect(this.#main_effect);
				if (this.#pending_effect) current_batch.skip_effect(this.#pending_effect);
				if (this.#failed_effect) current_batch.skip_effect(this.#failed_effect);
				current_batch.oncommit(() => {
					this.#handle_error(error);
				});
			} else {
				this.#handle_error(error);
			}
		}
		#handle_error(error) {
			if (this.#main_effect) {
				destroy_effect(this.#main_effect);
				this.#main_effect = null;
			}
			if (this.#pending_effect) {
				destroy_effect(this.#pending_effect);
				this.#pending_effect = null;
			}
			if (this.#failed_effect) {
				destroy_effect(this.#failed_effect);
				this.#failed_effect = null;
			}
			let failed = this.#props.failed;
			const handle_error_result = (transformed_error) => {
				const { reset, invoke_onerror } = this.#create_reset(transformed_error);
				invoke_onerror();
				if (failed) {
					this.#failed_effect = this.#run(() => {
						try {
							return branch(() => {
								var effect =  (active_effect);
								effect.b = this;
								effect.f |= BOUNDARY_EFFECT;
								failed(
									this.#anchor,
									() => transformed_error,
									() => reset
								);
							});
						} catch (error) {
							invoke_error_boundary(error,  (this.#effect.parent));
							return null;
						}
					});
				}
			};
			queue_micro_task(() => {
				var result;
				try {
					result = this.transform_error(error);
				} catch (e) {
					invoke_error_boundary(e, this.#effect && this.#effect.parent);
					return;
				}
				if (
					result !== null &&
					typeof result === 'object' &&
					typeof ( (result).then) === 'function'
				) {
					 (result).then(
						handle_error_result,
						(e) => invoke_error_boundary(e, this.#effect && this.#effect.parent)
					);
				} else {
					handle_error_result(result);
				}
			});
		}
	}

	function set_text(text, value) {
		var str = value == null ? '' : typeof value === 'object' ? `${value}` : value;
		if (str !== ( (text)[TEXT_CACHE] ??= text.nodeValue)) {
			 (text)[TEXT_CACHE] = str;
			text.nodeValue = `${str}`;
		}
	}
	function mount(component, options) {
		return _mount(component, options);
	}
	const listeners = new Map();
	function _mount(
		Component,
		{ target, anchor, props = {}, events, context, intro = true, transformError }
	) {
		init_operations();
		var component = undefined;
		var unmount = component_root(() => {
			var anchor_node = anchor ?? target.appendChild(create_text());
			boundary(
				 (anchor_node),
				{
					pending: () => {}
				},
				(anchor_node) => {
					push({});
					var ctx =  (component_context);
					if (context) ctx.c = context;
					if (events) {
						 (props).$$events = events;
					}
					component = Component(anchor_node, props) || mark_as_component();
					pop();
				},
				transformError
			);
			var registered_events = new Set();
			var event_handle = (events) => {
				for (var i = 0; i < events.length; i++) {
					var event_name = events[i];
					if (registered_events.has(event_name)) continue;
					registered_events.add(event_name);
					var passive = is_passive_event(event_name);
					for (const node of [target, document]) {
						var counts = listeners.get(node);
						if (counts === undefined) {
							counts = new Map();
							listeners.set(node, counts);
						}
						var count = counts.get(event_name);
						if (count === undefined) {
							node.addEventListener(event_name, handle_event_propagation, { passive });
							counts.set(event_name, 1);
						} else {
							counts.set(event_name, count + 1);
						}
					}
				}
			};
			event_handle(array_from(all_registered_events));
			root_event_handles.add(event_handle);
			return () => {
				for (var event_name of registered_events) {
					for (const node of [target, document]) {
						var counts =  (listeners.get(node));
						var count =  (counts.get(event_name));
						if (--count == 0) {
							node.removeEventListener(event_name, handle_event_propagation);
							counts.delete(event_name);
							if (counts.size === 0) {
								listeners.delete(node);
							}
						} else {
							counts.set(event_name, count);
						}
					}
				}
				root_event_handles.delete(event_handle);
				if (anchor_node !== anchor) {
					anchor_node.parentNode?.removeChild(anchor_node);
				}
			};
		});
		mounted_components.set(component, unmount);
		return component;
	}
	let mounted_components = new WeakMap();
	function unmount(component, options) {
		const fn = mounted_components.get(component);
		if (fn) {
			mounted_components.delete(component);
			return fn(options);
		}
		return Promise.resolve();
	}

	class BranchManager {
		anchor;
		#batches = new Map();
		#onscreen = new Map();
		#offscreen = new Map();
		#outroing = new Set();
		#transition = true;
		constructor(anchor, transition = true) {
			this.anchor = anchor;
			this.#transition = transition;
		}
		#commit = (batch) => {
			if (!this.#batches.has(batch)) return;
			var key =  (this.#batches.get(batch));
			var onscreen = this.#onscreen.get(key);
			if (onscreen) {
				resume_effect(onscreen);
				this.#outroing.delete(key);
			} else {
				var offscreen = this.#offscreen.get(key);
				if (offscreen) {
					resume_effect(offscreen.effect);
					this.#onscreen.set(key, offscreen.effect);
					this.#offscreen.delete(key);
					 (offscreen.fragment.lastChild).remove();
					this.anchor.before(offscreen.fragment);
					onscreen = offscreen.effect;
				}
			}
			for (const [b, k] of this.#batches) {
				this.#batches.delete(b);
				if (b === batch) {
					break;
				}
				const offscreen = this.#offscreen.get(k);
				if (offscreen) {
					destroy_effect(offscreen.effect);
					this.#offscreen.delete(k);
				}
			}
			for (const [k, effect] of this.#onscreen) {
				if (k === key || this.#outroing.has(k)) continue;
				const on_destroy = () => {
					const keys = Array.from(this.#batches.values());
					if (keys.includes(k)) {
						var fragment = document.createDocumentFragment();
						move_effect(effect, fragment);
						fragment.append(create_text());
						this.#offscreen.set(k, { effect, fragment });
					} else {
						destroy_effect(effect);
					}
					this.#outroing.delete(k);
					this.#onscreen.delete(k);
				};
				if (this.#transition || !onscreen) {
					this.#outroing.add(k);
					pause_effect(effect, on_destroy, false);
				} else {
					on_destroy();
				}
			}
		};
		#discard = (batch) => {
			this.#batches.delete(batch);
			const keys = Array.from(this.#batches.values());
			for (const [k, branch] of this.#offscreen) {
				if (!keys.includes(k)) {
					destroy_effect(branch.effect);
					this.#offscreen.delete(k);
				}
			}
		};
		ensure(key, fn) {
			var batch =  (current_batch);
			var defer = should_defer_append();
			if (fn && !this.#onscreen.has(key) && !this.#offscreen.has(key)) {
				if (defer) {
					var fragment = document.createDocumentFragment();
					var target = create_text();
					fragment.append(target);
					this.#offscreen.set(key, {
						effect: branch(() => fn(target)),
						fragment
					});
				} else {
					this.#onscreen.set(
						key,
						branch(() => fn(this.anchor))
					);
				}
			}
			this.#batches.set(batch, key);
			if (defer) {
				for (const [k, effect] of this.#onscreen) {
					if (k === key) {
						batch.unskip_effect(effect);
					} else {
						batch.skip_effect(effect);
					}
				}
				for (const [k, branch] of this.#offscreen) {
					if (k === key) {
						batch.unskip_effect(branch.effect);
					} else {
						batch.skip_effect(branch.effect);
					}
				}
				batch.oncommit(this.#commit);
				batch.ondiscard(this.#discard);
			} else {
				this.#commit(batch);
			}
		}
	}

	function if_block(node, fn, elseif = false) {
		var branches = new BranchManager(node);
		var flags = elseif ? EFFECT_TRANSPARENT : 0;
		function update_branch(key, fn) {
			branches.ensure(key, fn);
		}
		block(() => {
			var has_branch = false;
			fn((fn, key = 0) => {
				has_branch = true;
				update_branch(key, fn);
			});
			if (!has_branch) {
				update_branch(-1, null);
			}
		}, flags);
	}

	const NAN = Symbol('NaN');
	function key(node, get_key, render_fn) {
		var branches = new BranchManager(node);
		var legacy = !is_runes();
		block(() => {
			var key = get_key();
			if (key !== key) {
				key =  (NAN);
			}
			if (legacy && key !== null && typeof key === 'object') {
				key =  ({});
			}
			branches.ensure(key, render_fn);
		});
	}

	function index(_, i) {
		return i;
	}
	function pause_effects(state, to_destroy, controlled_anchor) {
		var transitions = [];
		var length = to_destroy.length;
		var group;
		var remaining = to_destroy.length;
		for (var i = 0; i < length; i++) {
			let effect = to_destroy[i];
			pause_effect(
				effect,
				() => {
					if (group) {
						group.pending.delete(effect);
						group.done.add(effect);
						if (group.pending.size === 0) {
							var groups =  (state.outrogroups);
							destroy_effects(state, array_from(group.done));
							groups.delete(group);
							if (groups.size === 0) {
								state.outrogroups = null;
							}
						}
					} else {
						remaining -= 1;
					}
				},
				false
			);
		}
		if (remaining === 0) {
			var fast_path =
				transitions.length === 0 && controlled_anchor !== null && state.pending.size === 0;
			if (fast_path) {
				var anchor =  (controlled_anchor);
				var parent_node =  (anchor.parentNode);
				clear_text_content(parent_node);
				parent_node.append(anchor);
				state.items.clear();
			}
			destroy_effects(state, to_destroy, !fast_path);
		} else {
			group = {
				pending: new Set(to_destroy),
				done: new Set()
			};
			(state.outrogroups ??= new Set()).add(group);
		}
	}
	function destroy_effects(state, to_destroy, remove_dom = true) {
		var preserved_effects;
		if (state.pending.size > 0) {
			preserved_effects = new Set();
			for (const keys of state.pending.values()) {
				for (const key of keys) {
					preserved_effects.add( (state.items.get(key)).e);
				}
			}
		}
		for (var i = 0; i < to_destroy.length; i++) {
			var e = to_destroy[i];
			if (preserved_effects?.has(e)) {
				e.f |= EFFECT_OFFSCREEN;
				const fragment = document.createDocumentFragment();
				move_effect(e, fragment);
			} else {
				destroy_effect(to_destroy[i], remove_dom);
			}
		}
	}
	var offscreen_anchor;
	function each(node, flags, get_collection, get_key, render_fn, fallback_fn = null) {
		var anchor = node;
		var items = new Map();
		var is_controlled = (flags & EACH_IS_CONTROLLED) !== 0;
		if (is_controlled) {
			var parent_node =  (node);
			anchor = parent_node.appendChild(create_text());
		}
		var fallback = null;
		var each_array = derived_safe_equal(() => {
			var collection = get_collection();
			return  (
				is_array(collection) ? collection : collection == null ? [] : array_from(collection)
			);
		});
		var array;
		var pending = new Map();
		var first_run = true;
		function commit(batch) {
			if ((state.effect.f & DESTROYED) !== 0) {
				return;
			}
			state.pending.delete(batch);
			state.fallback = fallback;
			reconcile(state, array, anchor, flags, get_key);
			if (fallback !== null) {
				if (array.length === 0) {
					if ((fallback.f & EFFECT_OFFSCREEN) === 0) {
						resume_effect(fallback);
					} else {
						fallback.f ^= EFFECT_OFFSCREEN;
						move(fallback, null, anchor);
					}
				} else {
					pause_effect(fallback, () => {
						fallback = null;
					});
				}
			}
		}
		function discard(batch) {
			state.pending.delete(batch);
		}
		var effect = block(() => {
			array =  (get$1(each_array));
			var length = array.length;
			var keys = new Set();
			var batch =  (current_batch);
			var defer = should_defer_append();
			for (var index = 0; index < length; index += 1) {
				var value = array[index];
				var key = get_key(value, index);
				var item = first_run ? null : items.get(key);
				if (item) {
					if (item.v) internal_set(item.v, value);
					if (item.i) internal_set(item.i, index);
					if (defer) {
						batch.unskip_effect(item.e);
					}
				} else {
					item = create_item(
						items,
						first_run ? anchor : (offscreen_anchor ??= create_text()),
						value,
						key,
						index,
						render_fn,
						flags,
						get_collection
					);
					if (!first_run) {
						item.e.f |= EFFECT_OFFSCREEN;
					}
					items.set(key, item);
				}
				keys.add(key);
			}
			if (length === 0 && fallback_fn && !fallback) {
				if (first_run) {
					fallback = branch(() => fallback_fn(anchor));
				} else {
					fallback = branch(() => fallback_fn((offscreen_anchor ??= create_text())));
					fallback.f |= EFFECT_OFFSCREEN;
				}
			}
			if (length > keys.size) {
				{
					each_key_duplicate();
				}
			}
			if (!first_run) {
				pending.set(batch, keys);
				if (defer) {
					for (const [key, item] of items) {
						if (!keys.has(key)) {
							batch.skip_effect(item.e);
						}
					}
					batch.oncommit(commit);
					batch.ondiscard(discard);
				} else {
					commit(batch);
				}
			}
			get$1(each_array);
		});
		var state = { effect, items, pending, outrogroups: null, fallback };
		first_run = false;
	}
	function skip_to_branch(effect) {
		while (effect !== null && (effect.f & BRANCH_EFFECT) === 0) {
			effect = effect.next;
		}
		return effect;
	}
	function reconcile(state, array, anchor, flags, get_key) {
		var is_animated = (flags & EACH_IS_ANIMATED) !== 0;
		var length = array.length;
		var items = state.items;
		var current = skip_to_branch(state.effect.first);
		var seen;
		var prev = null;
		var to_animate;
		var matched = [];
		var stashed = [];
		var value;
		var key;
		var effect;
		var i;
		if (is_animated) {
			for (i = 0; i < length; i += 1) {
				value = array[i];
				key = get_key(value, i);
				effect =  (items.get(key)).e;
				if ((effect.f & EFFECT_OFFSCREEN) === 0) {
					effect.nodes?.a?.measure();
					(to_animate ??= new Set()).add(effect);
				}
			}
		}
		for (i = 0; i < length; i += 1) {
			value = array[i];
			key = get_key(value, i);
			effect =  (items.get(key)).e;
			if (state.outrogroups !== null) {
				for (const group of state.outrogroups) {
					group.pending.delete(effect);
					group.done.delete(effect);
				}
			}
			if ((effect.f & INERT) !== 0) {
				resume_effect(effect);
				if (is_animated) {
					effect.nodes?.a?.unfix();
					(to_animate ??= new Set()).delete(effect);
				}
			}
			if ((effect.f & EFFECT_OFFSCREEN) !== 0) {
				effect.f ^= EFFECT_OFFSCREEN;
				if (effect === current) {
					move(effect, null, anchor);
				} else {
					var next = prev ? prev.next : current;
					if (effect === state.effect.last) {
						state.effect.last = effect.prev;
					}
					if (effect.prev) effect.prev.next = effect.next;
					if (effect.next) effect.next.prev = effect.prev;
					link(state, prev, effect);
					link(state, effect, next);
					move(effect, next, anchor);
					prev = effect;
					matched = [];
					stashed = [];
					current = skip_to_branch(prev.next);
					continue;
				}
			}
			if (effect !== current) {
				if (seen !== undefined && seen.has(effect)) {
					if (matched.length < stashed.length) {
						var start = stashed[0];
						var j;
						prev = start.prev;
						var a = matched[0];
						var b = matched[matched.length - 1];
						for (j = 0; j < matched.length; j += 1) {
							move(matched[j], start, anchor);
						}
						for (j = 0; j < stashed.length; j += 1) {
							seen.delete(stashed[j]);
						}
						link(state, a.prev, b.next);
						link(state, prev, a);
						link(state, b, start);
						current = start;
						prev = b;
						i -= 1;
						matched = [];
						stashed = [];
					} else {
						seen.delete(effect);
						move(effect, current, anchor);
						link(state, effect.prev, effect.next);
						link(state, effect, prev === null ? state.effect.first : prev.next);
						link(state, prev, effect);
						prev = effect;
					}
					continue;
				}
				matched = [];
				stashed = [];
				while (current !== null && current !== effect) {
					(seen ??= new Set()).add(current);
					stashed.push(current);
					current = skip_to_branch(current.next);
				}
				if (current === null) {
					continue;
				}
			}
			if ((effect.f & EFFECT_OFFSCREEN) === 0) {
				matched.push(effect);
			}
			prev = effect;
			current = skip_to_branch(effect.next);
		}
		if (state.outrogroups !== null) {
			for (const group of state.outrogroups) {
				if (group.pending.size === 0) {
					destroy_effects(state, array_from(group.done));
					state.outrogroups?.delete(group);
				}
			}
			if (state.outrogroups.size === 0) {
				state.outrogroups = null;
			}
		}
		if (current !== null || seen !== undefined) {
			var to_destroy = [];
			if (seen !== undefined) {
				for (effect of seen) {
					if ((effect.f & INERT) === 0) {
						to_destroy.push(effect);
					}
				}
			}
			while (current !== null) {
				if ((current.f & INERT) === 0 && current !== state.fallback) {
					to_destroy.push(current);
				}
				current = skip_to_branch(current.next);
			}
			var destroy_length = to_destroy.length;
			if (destroy_length > 0) {
				var controlled_anchor = (flags & EACH_IS_CONTROLLED) !== 0 && length === 0 ? anchor : null;
				if (is_animated) {
					for (i = 0; i < destroy_length; i += 1) {
						to_destroy[i].nodes?.a?.measure();
					}
					for (i = 0; i < destroy_length; i += 1) {
						to_destroy[i].nodes?.a?.fix();
					}
				}
				pause_effects(state, to_destroy, controlled_anchor);
			}
		}
		if (is_animated) {
			queue_micro_task(() => {
				if (to_animate === undefined) return;
				for (effect of to_animate) {
					effect.nodes?.a?.apply();
				}
			});
		}
	}
	function create_item(items, anchor, value, key, index, render_fn, flags, get_collection) {
		var v =
			(flags & EACH_ITEM_REACTIVE) !== 0
				? (flags & EACH_ITEM_IMMUTABLE) === 0
					? mutable_source(value, false, false)
					: source(value)
				: null;
		var i = (flags & EACH_INDEX_REACTIVE) !== 0 ? source(index) : null;
		return {
			v,
			i,
			e: branch(() => {
				render_fn(anchor, v ?? value, i ?? index, get_collection);
				return () => {
					items.delete(key);
				};
			})
		};
	}
	function move(effect, next, anchor) {
		if (!effect.nodes) return;
		var node = effect.nodes.start;
		var end = effect.nodes.end;
		var dest =
			next && (next.f & EFFECT_OFFSCREEN) === 0
				?  (next.nodes).start
				: anchor;
		while (node !== null) {
			var next_node =  (get_next_sibling(node));
			dest.before(node);
			if (node === end) {
				return;
			}
			node = next_node;
		}
	}
	function link(state, prev, next) {
		if (prev === null) {
			state.effect.first = next;
		} else {
			prev.next = next;
		}
		if (next === null) {
			state.effect.last = prev;
		} else {
			next.prev = prev;
		}
	}

	function html(
		node,
		get_value,
		is_controlled = false,
		svg = false,
		mathml = false,
		skip_warning = false
	) {
		var anchor = node;
		var value = '';
		if (is_controlled) {
			var parent_node =  (node);
		}
		template_effect(() => {
			var effect =  (active_effect);
			if (value === (value = get_value() ?? '')) {
				return;
			}
			if (is_controlled && true) {
				effect.nodes = null;
				parent_node.innerHTML =  (value);
				if (value !== '') {
					assign_nodes(
						 (get_first_child(parent_node)),
						 (parent_node.lastChild)
					);
				}
				return;
			}
			if (effect.nodes !== null) {
				remove_effect_dom(effect.nodes.start,  (effect.nodes.end));
				effect.nodes = null;
			}
			if (value === '') return;
			var ns = svg ? NAMESPACE_SVG : mathml ? NAMESPACE_MATHML : undefined;
			var wrapper =  (
				create_element(svg ? 'svg' : mathml ? 'math' : 'template', ns)
			);
			wrapper.innerHTML =  (value);
			var node = svg || mathml ? wrapper :  (wrapper).content;
			assign_nodes(
				 (get_first_child(node)),
				 (node.lastChild)
			);
			if (svg || mathml) {
				while (get_first_child(node)) {
					anchor.before( (get_first_child(node)));
				}
			} else {
				anchor.before(node);
			}
		});
	}

	function snippet(node, get_snippet, ...args) {
		var branches = new BranchManager(node);
		block(() => {
			const snippet = get_snippet() ?? null;
			branches.ensure(snippet, snippet && ((anchor) => snippet(anchor, ...args)));
		}, EFFECT_TRANSPARENT);
	}

	function component(node, get_component, render_fn) {
		var branches = new BranchManager(node);
		block(() => {
			var component = get_component() ?? null;
			branches.ensure(component, component && ((target) => render_fn(target, component)));
		}, EFFECT_TRANSPARENT);
	}

	function element(node, get_tag, is_svg, render_fn, get_namespace, location) {
		var element = null;
		var anchor =  (node);
		var branches = new BranchManager(anchor, false);
		block(() => {
			const next_tag = get_tag() || null;
			var ns = next_tag === 'svg'
					? NAMESPACE_SVG
					: undefined;
			if (next_tag === null) {
				branches.ensure(null, null);
				return;
			}
			branches.ensure(next_tag, (anchor) => {
				if (next_tag) {
					element = create_element(next_tag, ns);
					assign_nodes(element, element);
					if (render_fn) {
						var tmp_comment = null;
						var child_anchor = element.appendChild(create_text());
						render_fn(element, child_anchor);
						tmp_comment?.remove();
					}
					 (active_effect).nodes.end = element;
					anchor.before(element);
				}
			});
			return () => {
			};
		}, EFFECT_TRANSPARENT);
		teardown(() => {
		});
	}

	function append_styles$1(anchor, css) {
		effect(() => {
			anchor = active_effect?.parent?.nodes?.start ?? anchor;
			var root = anchor.getRootNode();
			var target =  (root).host
				?  (root)
				:  (root).head ??  (root.ownerDocument).head;
			if (!target.querySelector('#' + css.hash)) {
				const style = create_element('style');
				style.id = css.hash;
				style.textContent = css.code;
				target.appendChild(style);
			}
		});
	}

	function action(dom, action, get_value) {
		effect(() => {
			var payload = untrack(() => action(dom, get_value?.()) || {});
			if (payload?.destroy) {
				return () =>  (payload.destroy)();
			}
		});
	}

	function attach(node, get_fn) {
		var fn = undefined;
		var e;
		managed(() => {
			if (fn !== (fn = get_fn())) {
				if (e) {
					destroy_effect(e);
					e = null;
				}
				if (fn) {
					e = branch(() => {
						effect(() =>  (fn)(node));
					});
				}
			}
		});
	}

	function r(e){var t,f,n="";if("string"==typeof e||"number"==typeof e)n+=e;else if("object"==typeof e)if(Array.isArray(e)){var o=e.length;for(t=0;t<o;t++)e[t]&&(f=r(e[t]))&&(n&&(n+=" "),n+=f);}else for(f in e)e[f]&&(n&&(n+=" "),n+=f);return n}function clsx$1(){for(var e,t,f=0,n="",o=arguments.length;f<o;f++)(e=arguments[f])&&(t=r(e))&&(n&&(n+=" "),n+=t);return n}

	function clsx(value) {
		if (typeof value === 'object') {
			return clsx$1(value);
		} else {
			return value ?? '';
		}
	}
	const whitespace = [...' \t\n\r\f\u00a0\u000b\ufeff'];
	function to_class(value, hash, directives) {
		var classname = value == null ? '' : '' + value;
		if (hash) {
			classname = classname ? classname + ' ' + hash : hash;
		}
		if (directives) {
			for (var key of Object.keys(directives)) {
				if (directives[key]) {
					classname = classname ? classname + ' ' + key : key;
				} else if (classname.length) {
					var len = key.length;
					var a = 0;
					while ((a = classname.indexOf(key, a)) >= 0) {
						var b = a + len;
						if (
							(a === 0 || whitespace.includes(classname[a - 1])) &&
							(b === classname.length || whitespace.includes(classname[b]))
						) {
							classname = (a === 0 ? '' : classname.substring(0, a)) + classname.substring(b + 1);
						} else {
							a = b;
						}
					}
				}
			}
		}
		return classname === '' ? null : classname;
	}
	function append_styles(styles, important = false) {
		var separator = important ? ' !important;' : ';';
		var css = '';
		for (var key of Object.keys(styles)) {
			var value = styles[key];
			if (value != null && value !== '') {
				css += ' ' + key + ': ' + value + separator;
			}
		}
		return css;
	}
	function to_css_name(name) {
		if (name[0] !== '-' || name[1] !== '-') {
			return name.toLowerCase();
		}
		return name;
	}
	function to_style(value, styles) {
		if (styles) {
			var new_style = '';
			var normal_styles;
			var important_styles;
			if (Array.isArray(styles)) {
				normal_styles = styles[0];
				important_styles = styles[1];
			} else {
				normal_styles = styles;
			}
			if (value) {
				value = String(value)
					.replaceAll(/\/\*.*?\*\//g, '')
					.trim();
				var in_str = false;
				var in_apo = 0;
				var in_comment = false;
				var reserved_names = [];
				if (normal_styles) {
					reserved_names.push(...Object.keys(normal_styles).map(to_css_name));
				}
				if (important_styles) {
					reserved_names.push(...Object.keys(important_styles).map(to_css_name));
				}
				var start_index = 0;
				var name_index = -1;
				const len = value.length;
				for (var i = 0; i < len; i++) {
					var c = value[i];
					if (in_comment) {
						if (c === '/' && value[i - 1] === '*') {
							in_comment = false;
						}
					} else if (in_str) {
						if (in_str === c) {
							in_str = false;
						}
					} else if (c === '/' && value[i + 1] === '*') {
						in_comment = true;
					} else if (c === '"' || c === "'") {
						in_str = c;
					} else if (c === '(') {
						in_apo++;
					} else if (c === ')') {
						in_apo--;
					}
					if (!in_comment && in_str === false && in_apo === 0) {
						if (c === ':' && name_index === -1) {
							name_index = i;
						} else if (c === ';' || i === len - 1) {
							if (name_index !== -1) {
								var name = to_css_name(value.substring(start_index, name_index).trim());
								if (!reserved_names.includes(name)) {
									if (c !== ';') {
										i++;
									}
									var property = value.substring(start_index, i).trim();
									new_style += ' ' + property + ';';
								}
							}
							start_index = i + 1;
							name_index = -1;
						}
					}
				}
			}
			if (normal_styles) {
				new_style += append_styles(normal_styles);
			}
			if (important_styles) {
				new_style += append_styles(important_styles, true);
			}
			new_style = new_style.trim();
			return new_style === '' ? null : new_style;
		}
		return value == null ? null : String(value);
	}

	function set_class(dom, is_html, value, hash, prev_classes, next_classes) {
		var prev =  (dom)[CLASS_CACHE];
		if (
			prev !== value ||
			prev === undefined
		) {
			var next_class_name = to_class(value, hash, next_classes);
			{
				if (next_class_name == null) {
					dom.removeAttribute('class');
				} else if (is_html) {
					dom.className = next_class_name;
				} else {
					dom.setAttribute('class', next_class_name);
				}
			}
			 (dom)[CLASS_CACHE] = value;
		} else if (next_classes && prev_classes !== next_classes) {
			for (var key in next_classes) {
				var is_present = !!next_classes[key];
				if (prev_classes == null || is_present !== !!prev_classes[key]) {
					dom.classList.toggle(key, is_present);
				}
			}
		}
		return next_classes;
	}

	function update_styles(dom, prev = {}, next, priority) {
		for (var key in next) {
			var value = next[key];
			if (prev[key] !== value) {
				if (next[key] == null) {
					dom.style.removeProperty(key);
				} else {
					dom.style.setProperty(key, value, priority);
				}
			}
		}
	}
	function set_style(dom, value, prev_styles, next_styles) {
		var prev =  (dom)[STYLE_CACHE];
		if (prev !== value) {
			var next_style_attr = to_style(value, next_styles);
			{
				if (next_style_attr == null) {
					dom.removeAttribute('style');
				} else {
					dom.style.cssText = next_style_attr;
				}
			}
			 (dom)[STYLE_CACHE] = value;
		} else if (next_styles) {
			if (Array.isArray(next_styles)) {
				update_styles(dom, prev_styles?.[0], next_styles[0]);
				update_styles(dom, prev_styles?.[1], next_styles[1], 'important');
			} else {
				update_styles(dom, prev_styles, next_styles);
			}
		}
		return next_styles;
	}

	function set_selected(option, selected) {
		if (selected) {
			if (!option.hasAttribute('selected')) option.setAttribute('selected', '');
		} else {
			option.removeAttribute('selected');
		}
	}
	function set_default_select_value(select, value) {
		var mounting = !('__defaultValue' in select);
		if (!mounting && select.__defaultValue === value) return;
		select.__defaultValue = value;
		apply_default_select_value(select, !mounting || '__value' in select);
	}
	function apply_default_select_value(select, preserve) {
		var value = select.__defaultValue;
		var multiple = select.multiple;
		var values = multiple ? value ?? [] : null;
		if (multiple && !is_array(values)) return;
		var index = select.selectedIndex;
		var selected = preserve && multiple ? new Set(select.selectedOptions) : null;
		for (var option of select.options) {
			var option_value = get_option_value(option);
			set_selected(
				option,
				multiple ?  (values).includes(option_value) : is(option_value, value)
			);
		}
		if (!preserve) return;
		if (selected !== null) {
			for (option of select.options) {
				var was_selected = selected.has(option);
				if (option.selected !== was_selected) option.selected = was_selected;
			}
		} else if (select.selectedIndex !== index) {
			select.selectedIndex = index;
		}
	}
	function select_option(select, value, mounting = false) {
		if (select.multiple) {
			if (value == undefined) {
				return;
			}
			if (!is_array(value)) {
				return select_multiple_invalid_value();
			}
			for (var option of select.options) {
				option.selected = value.includes(get_option_value(option));
			}
			return;
		}
		for (option of select.options) {
			var option_value = get_option_value(option);
			if (is(option_value, value)) {
				option.selected = true;
				return;
			}
		}
		if (!mounting || value !== undefined) {
			select.selectedIndex = -1;
		}
	}
	function init_select(select) {
		var observer = new MutationObserver((entries) => {
			if (entries.every(is_selectedcontent_mutation)) return;
			if ('__defaultValue' in select) {
				apply_default_select_value(select, false);
			}
			if ('__value' in select) {
				select_option(select, select.__value);
			}
		});
		observer.observe(select, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['value']
		});
		teardown(() => {
			observer.disconnect();
		});
	}
	function bind_select_value(select, get, set = get) {
		var batches = new WeakSet();
		var mounting = true;
		listen_to_event_and_reset_event(select, 'change', (is_reset) => {
			var query = is_reset ? '[selected]' : ':checked';
			var value;
			if (select.multiple) {
				value = [].map.call(select.querySelectorAll(query), get_option_value);
			} else {
				var selected_option =
					select.querySelector(query) ??
					select.querySelector('option:not([disabled])');
				value = selected_option && get_option_value(selected_option);
			}
			set(value);
			select.__value = value;
			if (current_batch !== null) {
				batches.add(current_batch);
			}
		});
		effect(() => {
			var value = get();
			if (select === document.activeElement) {
				var batch =  (current_batch);
				if (batches.has(batch)) {
					return;
				}
			}
			select_option(select, value, mounting);
			if (mounting && value === undefined) {
				var selected_option = select.querySelector(':checked');
				if (selected_option !== null) {
					value = get_option_value(selected_option);
					set(value);
				}
			}
			select.__value = value;
			mounting = false;
		});
	}
	function get_option_value(option) {
		if ('__value' in option) {
			return option.__value;
		} else {
			return option.value;
		}
	}
	function is_selectedcontent_mutation(entry) {
		if ( (entry.target).closest('selectedcontent') !== null) {
			return true;
		}
		if (entry.type === 'childList') {
			var nodes = [...entry.addedNodes, ...entry.removedNodes];
			return nodes.length > 0 && nodes.every((node) => node.nodeName === 'SELECTEDCONTENT');
		}
		return false;
	}

	const CLASS = Symbol('class');
	const STYLE = Symbol('style');
	const IS_CUSTOM_ELEMENT = Symbol('is custom element');
	const IS_HTML = Symbol('is html');
	const INPUT_TAG = IS_XHTML ? 'input' : 'INPUT';
	const OPTION_TAG = IS_XHTML ? 'option' : 'OPTION';
	const SELECT_TAG = IS_XHTML ? 'select' : 'SELECT';
	const PROGRESS_TAG = IS_XHTML ? 'progress' : 'PROGRESS';
	function set_value(element, value) {
		var attributes = get_attributes(element);
		if (
			attributes.value ===
				(attributes.value =
					value ?? undefined) ||
			(element.value === value && (value !== 0 || element.nodeName !== PROGRESS_TAG))
		) {
			return;
		}
		element.value = value ?? '';
	}
	function set_checked(element, checked) {
		var attributes = get_attributes(element);
		if (
			attributes.checked ===
			(attributes.checked =
				checked ?? undefined)
		) {
			return;
		}
		element.checked = checked;
	}
	function set_attribute(element, attribute, value, skip_warning) {
		var attributes = get_attributes(element);
		if (attributes[attribute] === (attributes[attribute] = value)) return;
		if (attribute === 'loading') {
			element[LOADING_ATTR_SYMBOL] = value;
		}
		if (value == null) {
			element.removeAttribute(attribute);
		} else if (typeof value !== 'string' && get_setters(element).has(attribute)) {
			element[attribute] = value;
		} else {
			element.setAttribute(attribute, value);
		}
	}
	function set_attributes(
		element,
		prev,
		next,
		css_hash,
		should_remove_defaults = false,
		skip_warning = false
	) {
		var attributes = get_attributes(element);
		var is_custom_element = attributes[IS_CUSTOM_ELEMENT];
		var preserve_attribute_case = !attributes[IS_HTML];
		var current = prev || {};
		var is_option_element = element.nodeName === OPTION_TAG;
		var is_select_element = element.nodeName === SELECT_TAG;
		for (var key in prev) {
			if (!(key in next) && key[0] + key[1] !== '$$') {
				next[key] = null;
			}
		}
		if (next.class) {
			next.class = clsx(next.class);
		} else if (css_hash || next[CLASS]) {
			next.class = null;
		}
		if (next[STYLE]) {
			next.style ??= null;
		}
		var setters = get_setters(element);
		if (element.nodeName === INPUT_TAG && 'type' in next && ('value' in next || '__value' in next)) {
			var type = next.type;
			if (type !== current.type || (type === undefined && element.hasAttribute('type'))) {
				current.type = type;
				set_attribute(element, 'type', type);
			}
		}
		for (const key in next) {
			let value = next[key];
			if (is_option_element && key === 'value' && value == null) {
				element.value = element.__value = '';
				current[key] = value;
				continue;
			}
			if (key === 'class') {
				var is_html = element.namespaceURI === 'http://www.w3.org/1999/xhtml';
				set_class(element, is_html, value, css_hash, prev?.[CLASS], next[CLASS]);
				current[key] = value;
				current[CLASS] = next[CLASS];
				continue;
			}
			if (key === 'style') {
				set_style(element, value, prev?.[STYLE], next[STYLE]);
				current[key] = value;
				current[STYLE] = next[STYLE];
				continue;
			}
			var prev_value = current[key];
			if (value === prev_value && !(value === undefined && element.hasAttribute(key))) {
				continue;
			}
			current[key] = value;
			var prefix = key[0] + key[1];
			if (prefix === '$$') continue;
			if (prefix === 'on') {
				const opts = {};
				const event_handle_key = '$$' + key;
				let event_name = key.slice(2);
				var is_delegated = can_delegate_event(event_name);
				if (is_capture_event(event_name)) {
					event_name = event_name.slice(0, -7);
					opts.capture = true;
				}
				if (!is_delegated && prev_value) {
					if (value != null) continue;
					element.removeEventListener(event_name, current[event_handle_key], opts);
					current[event_handle_key] = null;
				}
				if (is_delegated) {
					delegated(event_name, element, value);
					delegate([event_name]);
				} else if (value != null) {
					function handle(evt) {
						current[key].call(this, evt);
					}
					current[event_handle_key] = create_event(event_name, element, handle, opts);
				}
			} else if (key === 'style') {
				set_attribute(element, key, value);
			} else if (key === 'autofocus') {
				autofocus( (element), Boolean(value));
			} else if (!is_custom_element && (key === '__value' || (key === 'value' && value != null))) {
				element.value = element.__value = value;
			} else if (key === 'selected' && is_option_element) {
				set_selected( (element), value);
			} else {
				var name = key;
				if (!preserve_attribute_case) {
					name = normalize_attribute(name);
				}
				var is_default = name === 'defaultValue' || name === 'defaultChecked';
				if (is_select_element && name === 'defaultValue') continue;
				if (value == null && !is_custom_element && !is_default) {
					attributes[key] = null;
					if (name === 'value' || name === 'checked') {
						let input =  (element);
						const use_default = prev === undefined;
						if (name === 'value') {
							let previous = input.defaultValue;
							input.removeAttribute(name);
							input.defaultValue = previous;
							input.value = input.__value = use_default ? previous : null;
						} else {
							let previous = input.defaultChecked;
							input.removeAttribute(name);
							input.defaultChecked = previous;
							input.checked = use_default ? previous : false;
						}
					} else {
						element.removeAttribute(key);
					}
				} else if (
					is_default ||
					((is_custom_element || typeof value !== 'string') && setters.has(name))
				) {
					element[name] = value;
					if (name in attributes) attributes[name] = UNINITIALIZED;
				} else if (typeof value !== 'function') {
					set_attribute(element, name, value);
				}
			}
		}
		return current;
	}
	function attribute_effect(
		element,
		fn,
		sync = [],
		async = [],
		blockers = [],
		css_hash,
		should_remove_defaults = false,
		skip_warning = false
	) {
		flatten(blockers, sync, async, (values) => {
			var prev = undefined;
			var effects = {};
			var is_select = element.nodeName === SELECT_TAG;
			var inited = false;
			managed(() => {
				var next = fn(...values.map(get$1));
				var current = set_attributes(
					element,
					prev,
					next,
					css_hash,
					should_remove_defaults,
					skip_warning
				);
				if (inited && is_select) {
					var select =  (element);
					if ('defaultValue' in next) {
						set_default_select_value(select, next.defaultValue);
					}
					if ('value' in next) {
						select_option(select, next.value);
					}
				}
				for (let symbol of Object.getOwnPropertySymbols(effects)) {
					if (!next[symbol]) destroy_effect(effects[symbol]);
				}
				for (let symbol of Object.getOwnPropertySymbols(next)) {
					var n = next[symbol];
					if (symbol.description === ATTACHMENT_KEY && (!prev || n !== prev[symbol])) {
						if (effects[symbol]) destroy_effect(effects[symbol]);
						effects[symbol] = branch(() => attach(element, () => n));
					}
					current[symbol] = n;
				}
				prev = current;
			});
			if (is_select) {
				var select =  (element);
				effect(() => {
					var attrs =  (prev);
					if ('defaultValue' in attrs) {
						set_default_select_value(select, attrs.defaultValue);
					}
					select_option(select, attrs.value, true);
					init_select(select);
				});
			}
			inited = true;
		});
	}
	function get_attributes(element) {
		return  (
			 (element)[ATTRIBUTES_CACHE] ??= {
				[IS_CUSTOM_ELEMENT]: element.nodeName.includes('-'),
				[IS_HTML]: element.namespaceURI === NAMESPACE_HTML
			}
		);
	}
	var setters_cache = new Map();
	function get_setters(element) {
		var cache_key = element.getAttribute('is') || element.nodeName;
		var setters = setters_cache.get(cache_key);
		if (setters) return setters;
		setters_cache.set(cache_key, (setters = new Set()));
		var descriptors;
		var proto = element;
		var element_proto = Element.prototype;
		while (element_proto !== proto) {
			descriptors = get_descriptors(proto);
			for (var key in descriptors) {
				if (
					descriptors[key].set &&
					key !== 'innerHTML' &&
					key !== 'textContent' &&
					key !== 'innerText'
				) {
					setters.add(key);
				}
			}
			proto = get_prototype_of(proto);
		}
		return setters;
	}

	function bind_value(input, get, set = get) {
		var batches = new WeakSet();
		listen_to_event_and_reset_event(input, 'input', async (is_reset) => {
			var value = is_reset ? input.defaultValue : input.value;
			value = is_numberlike_input(input) ? to_number(value) : value;
			set(value);
			if (current_batch !== null) {
				batches.add(current_batch);
			}
			await tick();
			if (value !== (value = get())) {
				var start = input.selectionStart;
				var end = input.selectionEnd;
				var length = input.value.length;
				input.value = value ?? '';
				if (end !== null) {
					var new_length = input.value.length;
					if (start === end && end === length && new_length > length) {
						input.selectionStart = new_length;
						input.selectionEnd = new_length;
					} else {
						input.selectionStart = start;
						input.selectionEnd = Math.min(end, new_length);
					}
				}
			}
		});
		if (
			(untrack(get) == null && input.value)
		) {
			set(is_numberlike_input(input) ? to_number(input.value) : input.value);
			if (current_batch !== null) {
				batches.add(current_batch);
			}
		}
		render_effect(() => {
			var value = get();
			if (input === document.activeElement) {
				var batch =  (current_batch);
				if (batches.has(batch)) {
					return;
				}
			}
			if (is_numberlike_input(input) && value === to_number(input.value)) {
				return;
			}
			if (input.type === 'date' && !value && !input.value) {
				return;
			}
			if (value !== input.value) {
				input.value = value ?? '';
			}
		});
	}
	const pending = new Set();
	function bind_group(inputs, group_index, input, get, set = get) {
		var is_checkbox = input.getAttribute('type') === 'checkbox';
		var binding_group = inputs;
		if (group_index !== null) {
			for (var index of group_index) {
				binding_group = binding_group[index] ??= [];
			}
		}
		binding_group.push(input);
		listen_to_event_and_reset_event(
			input,
			'change',
			() => {
				var value = input.__value;
				if (is_checkbox) {
					value = get_binding_group_value(binding_group, value, input.checked);
				}
				set(value);
			},
			() => set(is_checkbox ? [] : null)
		);
		render_effect(() => {
			var value = get();
			if (is_checkbox) {
				value = value || [];
				input.checked = value.includes(input.__value);
			} else {
				input.checked = is(input.__value, value);
			}
		});
		teardown(() => {
			var index = binding_group.indexOf(input);
			if (index !== -1) {
				binding_group.splice(index, 1);
			}
		});
		if (!pending.has(binding_group)) {
			pending.add(binding_group);
			queue_micro_task(() => {
				binding_group.sort((a, b) => (a.compareDocumentPosition(b) === 4 ? -1 : 1));
				pending.delete(binding_group);
			});
		}
		queue_micro_task(() => {
		});
	}
	function bind_checked(input, get, set = get) {
		listen_to_event_and_reset_event(input, 'change', (is_reset) => {
			var value = is_reset ? input.defaultChecked : input.checked;
			set(value);
		});
		if (
			untrack(get) == null
		) {
			set(input.checked);
		}
		render_effect(() => {
			var value = get();
			input.checked = Boolean(value);
		});
	}
	function get_binding_group_value(group, __value, checked) {
		var value = new Set();
		for (var i = 0; i < group.length; i += 1) {
			if (group[i].checked) {
				value.add(group[i].__value);
			}
		}
		if (!checked) {
			value.delete(__value);
		}
		return Array.from(value);
	}
	function is_numberlike_input(input) {
		var type = input.type;
		return type === 'number' || type === 'range';
	}
	function to_number(value) {
		return value === '' ? null : +value;
	}

	function is_bound_this(bound_value, element_or_component) {
		return (
			bound_value === element_or_component || bound_value?.[STATE_SYMBOL] === element_or_component
		);
	}
	function bind_this(
		element_or_component = mark_as_component(),
		update,
		get_value,
		get_parts
	) {
		var component_effect =  (component_context).r;
		var parent =  (active_effect);
		effect(() => {
			var old_parts;
			var parts;
			render_effect(() => {
				old_parts = parts;
				parts = [];
				untrack(() => {
					if (!is_bound_this(get_value(...parts), element_or_component)) {
						update(element_or_component, ...parts);
						if (old_parts && is_bound_this(get_value(...old_parts), element_or_component)) {
							update(null, ...old_parts);
						}
					}
				});
			});
			return () => {
				let p = parent;
				while (p !== component_effect && p.parent !== null && p.parent.f & DESTROYING) {
					p = p.parent;
				}
				const teardown = () => {
					if (parts && is_bound_this(get_value(...parts), element_or_component)) {
						update(null, ...parts);
					}
				};
				const original_teardown = p.teardown;
				p.teardown = () => {
					teardown();
					original_teardown?.();
				};
			};
		});
		return element_or_component;
	}

	const rest_props_handler = {
		get(target, key) {
			if (target.exclude.has(key)) return;
			return target.props[key];
		},
		set(target, key) {
			return false;
		},
		getOwnPropertyDescriptor(target, key) {
			if (target.exclude.has(key)) return;
			if (key in target.props) {
				return {
					enumerable: true,
					configurable: true,
					value: target.props[key]
				};
			}
		},
		has(target, key) {
			if (target.exclude.has(key)) return false;
			return key in target.props;
		},
		ownKeys(target) {
			return Reflect.ownKeys(target.props).filter((key) => !target.exclude.has(key));
		}
	};
	function rest_props(props, exclude, name) {
		return new Proxy({ props, exclude }, rest_props_handler);
	}
	function prop(props, key, flags, fallback) {
		var runes = !legacy_mode_flag || (flags & PROPS_IS_RUNES) !== 0;
		var bindable = (flags & PROPS_IS_BINDABLE) !== 0;
		var lazy = (flags & PROPS_IS_LAZY_INITIAL) !== 0;
		var fallback_value =  (fallback);
		var fallback_dirty = true;
		var fallback_signal =  (undefined);
		var get_fallback = () => {
			if (lazy && runes) {
				fallback_signal ??= derived( (fallback));
				return get$1(fallback_signal);
			}
			if (fallback_dirty) {
				fallback_dirty = false;
				fallback_value = lazy
					? untrack( (fallback))
					:  (fallback);
			}
			return fallback_value;
		};
		let setter;
		if (bindable) {
			var is_entry_props = STATE_SYMBOL in props || LEGACY_PROPS in props;
			setter =
				get_descriptor(props, key)?.set ??
				(is_entry_props && key in props ? (v) => (props[key] = v) : undefined);
		}
		var initial_value;
		var is_store_sub = false;
		if (bindable) {
			[initial_value, is_store_sub] = capture_store_binding(() =>  (props[key]));
		} else {
			initial_value =  (props[key]);
		}
		if (initial_value === undefined && fallback !== undefined) {
			initial_value = get_fallback();
			if (setter) {
				if (runes) props_invalid_value();
				setter(initial_value);
			}
		}
		var getter;
		if (runes) {
			getter = () => {
				var value =  (props[key]);
				if (value === undefined) return get_fallback();
				fallback_dirty = true;
				return value;
			};
		} else {
			getter = () => {
				var value =  (props[key]);
				if (value !== undefined) {
					fallback_value =  (undefined);
				}
				return value === undefined ? fallback_value : value;
			};
		}
		if (runes && (flags & PROPS_IS_UPDATED) === 0) {
			return getter;
		}
		if (setter) {
			var legacy_parent = props.$$legacy;
			return  (
				function ( value,  mutation) {
					if (arguments.length > 0) {
						if (!runes || !mutation || legacy_parent || is_store_sub) {
							 (setter)(mutation ? getter() : value);
						}
						return value;
					}
					return getter();
				}
			);
		}
		var overridden = false;
		var d = ((flags & PROPS_IS_IMMUTABLE) !== 0 ? derived : derived_safe_equal)(() => {
			overridden = false;
			return getter();
		});
		if (bindable) get$1(d);
		var parent_effect =  (active_effect);
		return  (
			function ( value,  mutation) {
				if (arguments.length > 0) {
					const new_value = mutation ? get$1(d) : runes && bindable ? proxy(value) : value;
					set(d, new_value);
					overridden = true;
					if (fallback_value !== undefined) {
						fallback_value = new_value;
					}
					return value;
				}
				if ((is_destroying_effect && overridden) || (parent_effect.f & DESTROYED) !== 0) {
					return d.v;
				}
				return get$1(d);
			}
		);
	}

	const empty = { path: null, markdown: null, settings: { path: "settings.md", markdown: null }, editor: false };
	let current$1 = null;
	function seed() {
	  if (current$1) return current$1
	  const element = document.getElementById("vowel-source");
	  try {
	    current$1 = element ? { ...empty, ...JSON.parse(element.textContent) } : { ...empty };
	  } catch {
	    current$1 = { ...empty };
	  }
	  return current$1
	}
	function getSource() {
	  return seed()
	}
	function updateFromTarget(target) {
	  const source = seed();
	  if (typeof target.source === "string") source.path = target.source;
	  if (typeof target.metadata?.markdown === "string") source.markdown = target.metadata.markdown;
	}

	const channel = { socket: null, next: 1, pending: new Map(), listeners: new Set(), targets: new Set(), builds: new Set() };
	async function command(name, payload, { progress } = {}) {
	  const socket = channel.socket;
	  if (socket?.readyState === 0) await new Promise(resolve => socket.addEventListener("open", resolve, { once: true }));
	  if (!socket || socket.readyState !== 1) throw new Error("Not connected to the preview server.")
	  const id = channel.next++;
	  return new Promise((resolve, reject) => {
	    channel.pending.set(id, { resolve, reject, progress });
	    socket.send(JSON.stringify({ action: "command", id, command: name, payload }));
	  })
	}
	function onConnection(listener) {
	  channel.listeners.add(listener);
	  listener(channel.socket?.readyState === 1);
	  return () => channel.listeners.delete(listener)
	}
	function onPageTarget(listener) {
	  channel.targets.add(listener);
	  return () => channel.targets.delete(listener)
	}
	function onSiteChange(listener) {
	  channel.builds.add(listener);
	  return () => channel.builds.delete(listener)
	}
	function openSocket() {
	  console.info("Socket opened");
	  const socket = new WebSocket(`ws://${window.location.host}`);
	  channel.socket = socket;
	  socket.addEventListener('open', () => {
	    socket.send('opened');
	    channel.listeners.forEach(listener => listener(true));
	  });
	  socket.addEventListener("close", () => {
	    console.info("Socket closed");
	    channel.listeners.forEach(listener => listener(false));
	    channel.pending.forEach(({ reject }) => reject(new Error("The preview server went away.")));
	    channel.pending.clear();
	    socket.close();
	    const whenBack = () => fetch(location.href, { method: "HEAD", cache: "no-store" }).then(() => {
	      if (document.documentElement.dataset.vowelDirty === "true") openSocket();
	      else location.reload();
	    }, () => setTimeout(whenBack, 1000));
	    setTimeout(whenBack, 1000);
	  });
	  function isOpen() {
	    return socket.readyState === 1
	  }
	  socket.addEventListener('message', e => {
	    if (!isOpen()) return
	    const target = JSON.parse(e.data);
	    if (target && target.id !== undefined && target.status) {
	      const waiting = channel.pending.get(target.id);
	      if (!waiting) return
	      if (target.status !== "ok" && target.status !== "error") return waiting.progress?.(target)
	      channel.pending.delete(target.id);
	      if (target.status === "ok") waiting.resolve(target.data);
	      else waiting.reject(new Error(target.message));
	      return
	    }
	    channel.builds.forEach(listener => listener());
	    if (target.extension !== ".html") {
	      retryImages("/" + target.path);
	      return
	    }
	    const regex = new RegExp(window.location.pathname + "(index)?(\\.html)");
	    if (!("/" + target.path).match(regex)) return
	    updateFromTarget(target);
	    if (!target.data) {
	      if (document.documentElement.dataset.vowelEditing === "true") return
	      location.reload();
	      return
	    }
	    const next = new DOMParser().parseFromString(target.data, "text/html");
	    patchHead(document.head, next.head);
	    patchBody(document.body, next.body);
	    channel.targets.forEach(listener => listener(next));
	  });
	}
	function patchHead(head, nextHead) {
	  const nextTitle = nextHead.querySelector("title");
	  if (nextTitle && document.title !== nextTitle.textContent) document.title = nextTitle.textContent;
	  const isTitle = element => element.tagName === "TITLE";
	  const remaining = new Map();
	  for (const element of head.children) {
	    if (isTitle(element) || isClients(element)) continue
	    const key = element.outerHTML;
	    if (!remaining.has(key)) remaining.set(key, []);
	    remaining.get(key).push(element);
	  }
	  const keep = new Set();
	  const pending = [];
	  const place = (clone, before) => {
	    before ? head.insertBefore(clone, before) : head.appendChild(clone);
	    keep.add(clone);
	  };
	  for (const element of nextHead.children) {
	    if (isTitle(element)) continue
	    const matches = remaining.get(element.outerHTML);
	    const existing = matches && matches.shift();
	    if (existing) {
	      pending.forEach(clone => place(clone, existing));
	      pending.length = 0;
	      keep.add(existing);
	      continue
	    }
	    pending.push(document.importNode(element, true));
	  }
	  pending.forEach(clone => place(clone, null));
	  for (const element of [...head.children]) {
	    if (isTitle(element) || keep.has(element) || isClients(element)) continue
	    element.remove();
	  }
	}
	function isClients(element) {
	  return element.hasAttribute("data-vowel-client") || (element.tagName === "STYLE" && element.id.startsWith("svelte-"))
	}
	function patchBody(body, nextBody) {
	  const editing = document.documentElement.dataset.vowelEditing === "true";
	  const keyOf = element => element.id ? `${element.tagName}#${element.id}` : element.tagName;
	  const incoming = [...nextBody.children].filter(wasProduced);
	  const produced = new Set(incoming.map(keyOf));
	  const current = new Map();
	  for (const element of body.children) {
	    if (!wasProduced(element)) continue
	    const key = keyOf(element);
	    if (produced.has(key) && !current.has(key)) current.set(key, element);
	  }
	  const placed = new Set();
	  let cursor = null;
	  for (const element of incoming) {
	    const key = keyOf(element);
	    const existing = current.get(key);
	    if (existing && editing && existing.tagName === "MAIN") {
	      placed.add(existing);
	      cursor = existing;
	      continue
	    }
	    const fresh = document.importNode(element, true);
	    if (existing) {
	      existing.replaceWith(fresh);
	    } else if (cursor) {
	      cursor.after(fresh);
	    } else {
	      body.prepend(fresh);
	    }
	    placed.add(fresh);
	    cursor = fresh;
	  }
	  for (const [, element] of current) {
	    if (!placed.has(element) && element.isConnected) element.remove();
	  }
	  for (const element of [...body.children]) {
	    if (!produced.has(keyOf(element)) && wasProduced(element)) element.remove();
	  }
	}
	function retryImages(url) {
	  const failed = [...document.images].filter(img => img.complete && img.naturalWidth === 0);
	  const elements = failed.map(img => img.parentElement?.tagName === "PICTURE" ? img.parentElement : img);
	  const naming = elements.filter(element => urlsOf(element).includes(url));
	  for (const element of naming) element.replaceWith(element.cloneNode(true));
	}
	function urlsOf(element) {
	  const nodes = [element, ...element.querySelectorAll("source, img")];
	  return nodes.flatMap(node => {
	    const candidates = (node.getAttribute("srcset") ?? "").split(",").map(candidate => candidate.trim().split(/\s+/)[0]);
	    return [node.getAttribute("src"), ...candidates].filter(Boolean)
	  })
	}
	function wasProduced(element) {
	  if (element.tagName === "SCRIPT") return false
	  if (element.hasAttribute("data-vowel-client")) return false
	  return ["HEADER", "MAIN", "ASIDE", "FOOTER", "NAV"].includes(element.tagName) || Boolean(element.id)
	}

	const PUBLIC_VERSION = '5';

	if (typeof window !== 'undefined') {
		((window.__svelte ??= {}).v ??= new Set()).add(PUBLIC_VERSION);
	}

	const SEGMENTER = new Intl.Segmenter('en', { granularity: 'grapheme' });
	const VIRTUAL_KEYBOARD_MIN_HEIGHT = 50;
	function is_virtual_keyboard_active() {
	    if (typeof window === 'undefined' || typeof document === 'undefined') {
	        return false;
	    }
	    if (!is_mobile_browser()) {
	        return false;
	    }
	    const visual_viewport = window.visualViewport;
	    if (!visual_viewport) {
	        return false;
	    }
	    return visual_viewport.height < document.documentElement.clientHeight - VIRTUAL_KEYBOARD_MIN_HEIGHT;
	}
	function is_mobile_browser() {
	    if (typeof navigator === 'undefined') {
	        return false;
	    }
	    const user_agent = navigator.userAgent;
	    return /iPhone|iPad|iPod|Android|Mobile/i.test(user_agent);
	}
	function get_char_length(str) {
	    return [...SEGMENTER.segment(str)].length;
	}
	function char_slice(str, start, end = undefined) {
	    const segments = [...SEGMENTER.segment(str)];
	    return segments
	        .slice(start, end)
	        .map((s) => s.segment)
	        .join('');
	}
	function char_to_utf16_offset(str, char_offset) {
	    const segments = [...SEGMENTER.segment(str)];
	    let utf16_offset = 0;
	    for (let i = 0; i < Math.min(char_offset, segments.length); i++) {
	        utf16_offset += segments[i].segment.length;
	    }
	    return utf16_offset;
	}
	function split_text(text_value, at_position) {
	    const { content } = text_value;
	    const left = {
	        content: char_slice(content, 0, at_position),
	        marks: [],
	        annotations: []
	    };
	    const right = {
	        content: char_slice(content, at_position),
	        marks: [],
	        annotations: []
	    };
	    for (const key of ['marks', 'annotations']) {
	        for (const { start_offset, end_offset, node_id } of text_value[key] ?? []) {
	            if (end_offset <= at_position) {
	                left[key].push({ start_offset, end_offset, node_id });
	            }
	            else if (start_offset >= at_position) {
	                right[key].push({
	                    start_offset: start_offset - at_position,
	                    end_offset: end_offset - at_position,
	                    node_id
	                });
	            }
	            else {
	                left[key].push({ start_offset, end_offset: at_position, node_id });
	                right[key].push({ start_offset: 0, end_offset: end_offset - at_position, node_id });
	            }
	        }
	    }
	    return [left, right];
	}
	function join_text(first_text, second_text) {
	    const joined = {
	        content: first_text.content + second_text.content,
	        marks: [],
	        annotations: []
	    };
	    const offset = get_char_length(first_text.content);
	    for (const key of ['marks', 'annotations']) {
	        const joined_ranges = (first_text[key] ?? []).map((range) => ({ ...range }));
	        for (const { start_offset, end_offset, node_id } of second_text[key] ?? []) {
	            const shifted_range = {
	                start_offset: start_offset + offset,
	                end_offset: end_offset + offset,
	                node_id
	            };
	            const last_range = joined_ranges[joined_ranges.length - 1];
	            if (last_range &&
	                last_range.end_offset === shifted_range.start_offset &&
	                last_range.node_id === shifted_range.node_id) {
	                last_range.end_offset = shifted_range.end_offset;
	            }
	            else {
	                joined_ranges.push(shifted_range);
	            }
	        }
	        joined[key] = joined_ranges;
	    }
	    return joined;
	}
	const PATH_SEPARATOR = '__';
	const PATH_STRING_SEGMENT_RE = /^[A-Za-z_][A-Za-z0-9_-]*$/;
	const PATH_INDEX_SEGMENT_RE = /^(0|[1-9]\d*)$/;
	function is_path_string_segment_valid(segment) {
	    return (typeof segment === 'string' &&
	        PATH_STRING_SEGMENT_RE.test(segment) &&
	        !segment.includes(PATH_SEPARATOR));
	}
	function assert_path_string_segment(segment, label = 'Path segment') {
	    if (!is_path_string_segment_valid(segment)) {
	        throw new Error(`${label} must start with a letter or underscore and contain only letters, numbers, underscores, or dashes. It must not contain "${PATH_SEPARATOR}".`);
	    }
	}
	function serialize_path(path) {
	    return path
	        .map((segment) => {
	        if (typeof segment === 'number') {
	            if (!Number.isInteger(segment) || segment < 0) {
	                throw new Error(`Path index must be a non-negative integer: ${segment}`);
	            }
	            return String(segment);
	        }
	        assert_path_string_segment(segment);
	        return segment;
	    })
	        .join(PATH_SEPARATOR);
	}
	function deserialize_path(serialized_path) {
	    if (serialized_path === '')
	        return [];
	    return serialized_path.split(PATH_SEPARATOR).map((segment) => {
	        if (segment === '') {
	            throw new Error(`Invalid serialized path: ${serialized_path}`);
	        }
	        if (/^\d+$/.test(segment)) {
	            if (!PATH_INDEX_SEGMENT_RE.test(segment)) {
	                throw new Error(`Invalid serialized path index: ${segment}`);
	            }
	            return Number(segment);
	        }
	        assert_path_string_segment(segment, 'Serialized path segment');
	        return segment;
	    });
	}
	function paths_equal(a, b) {
	    if (a.length !== b.length)
	        return false;
	    return a.every((segment, index) => segment === b[index]);
	}
	function traverse_ids(node_id, schema, nodes) {
	    const ids = [];
	    const visited = {};
	    const visit = (node) => {
	        if (!node || visited[node.id]) {
	            return;
	        }
	        visited[node.id] = true;
	        for (const [property_name, value] of Object.entries(node)) {
	            const property_definition = schema[node.type].properties[property_name];
	            if (property_definition?.type === 'node_array') {
	                for (const v of value?.nodes || []) {
	                    if (typeof v === 'string') {
	                        visit(nodes[v]);
	                    }
	                }
	                for (const range of [...(value?.marks || []), ...(value?.annotations || [])]) {
	                    visit(nodes[range.node_id]);
	                }
	            }
	            else if (property_definition?.type === 'node') {
	                visit(nodes[value]);
	            }
	            else if (property_definition?.type === 'text') {
	                for (const range of [...(value.marks || []), ...(value.annotations || [])]) {
	                    visit(nodes[range.node_id]);
	                }
	            }
	        }
	        ids.push(node.id);
	    };
	    visit(nodes[node_id]);
	    return ids;
	}
	function traverse(node_id, schema, nodes) {
	    const json = [];
	    const visited = {};
	    const visit = (node) => {
	        if (!node || visited[node.id]) {
	            return;
	        }
	        visited[node.id] = true;
	        for (const [property_name, value] of Object.entries(node)) {
	            const property_definition = schema[node.type].properties[property_name];
	            if (property_definition?.type === 'node_array') {
	                const node_ids = value?.nodes || [];
	                for (const v of node_ids) {
	                    if (typeof v === 'string') {
	                        visit(nodes[v]);
	                    }
	                }
	                for (const range of [...(value?.marks || []), ...(value?.annotations || [])]) {
	                    visit(nodes[range.node_id]);
	                }
	            }
	            else if (property_definition?.type === 'node') {
	                visit(nodes[value]);
	            }
	            else if (property_definition?.type === 'text') {
	                for (const range of [...(value.marks || []), ...(value.annotations || [])]) {
	                    visit(nodes[range.node_id]);
	                }
	            }
	        }
	        json.push(structuredClone(node));
	    };
	    visit(nodes[node_id]);
	    return json;
	}
	function get_selection_range(selection) {
	    if (selection && selection.type !== 'property') {
	        return {
	            start_offset: Math.min(selection.anchor_offset, selection.focus_offset),
	            end_offset: Math.max(selection.anchor_offset, selection.focus_offset)
	        };
	    }
	    else {
	        return null;
	    }
	}
	function is_selection_collapsed(selection) {
	    if (selection && selection.type !== 'property') {
	        return selection.anchor_offset === selection.focus_offset;
	    }
	    else {
	        return false;
	    }
	}
	function adjust_ranges_for_deletion(ranges, start, end) {
	    const removed_node_ids = [];
	    const deletion_length = end - start;
	    const next_ranges = ranges
	        .map((range) => {
	        if (range.end_offset <= start)
	            return range;
	        let start_offset = range.start_offset;
	        if (range.start_offset >= end) {
	            start_offset -= deletion_length;
	        }
	        else if (range.start_offset > start) {
	            start_offset = start;
	        }
	        let end_offset = range.end_offset;
	        if (range.end_offset >= end) {
	            end_offset -= deletion_length;
	        }
	        else if (range.end_offset > start) {
	            end_offset = start;
	        }
	        if (start_offset >= end_offset) {
	            removed_node_ids.push(range.node_id);
	            return null;
	        }
	        return { start_offset, end_offset, node_id: range.node_id };
	    })
	        .filter((range) => range !== null);
	    return { ranges: next_ranges, removed_node_ids };
	}
	function adjust_ranges_for_insertion(ranges, offset, length) {
	    if (length === 0)
	        return ranges;
	    return ranges.map((range) => {
	        if (range.end_offset <= offset)
	            return range;
	        if (range.start_offset < offset) {
	            return {
	                start_offset: range.start_offset,
	                end_offset: range.end_offset + length,
	                node_id: range.node_id
	            };
	        }
	        return {
	            start_offset: range.start_offset + length,
	            end_offset: range.end_offset + length,
	            node_id: range.node_id
	        };
	    });
	}
	function are_ranges_exclusive(ranges, length = Infinity) {
	    const sorted = [...ranges].sort((a, b) => a.start_offset - b.start_offset || a.end_offset - b.end_offset);
	    return sorted.every((range, index) => Number.isInteger(range.start_offset) &&
	        Number.isInteger(range.end_offset) &&
	        range.start_offset >= 0 &&
	        range.start_offset < range.end_offset &&
	        range.end_offset <= length &&
	        (index === 0 || range.start_offset >= sorted[index - 1].end_offset));
	}
	function calculate_fragment_ranges(length, marks, selection_highlight_range) {
	    const fragments = [];
	    let last_index = 0;
	    const ranges = [...marks, ...(selection_highlight_range ? [selection_highlight_range] : [])].sort((a, b) => a.start_offset - b.start_offset);
	    for (const range of ranges) {
	        if (range.start_offset > last_index) {
	            fragments.push({
	                type: 'content',
	                start_offset: last_index,
	                end_offset: range.start_offset
	            });
	        }
	        if ('node_id' in range) {
	            const mark = range;
	            const mark_index = mark.mark_index ?? marks.indexOf(mark);
	            fragments.push({
	                type: 'mark',
	                start_offset: mark.start_offset,
	                end_offset: mark.end_offset,
	                node_id: mark.node_id,
	                mark_index
	            });
	        }
	        else {
	            fragments.push({
	                type: 'selection_highlight',
	                start_offset: range.start_offset,
	                end_offset: range.end_offset
	            });
	        }
	        last_index = range.end_offset;
	    }
	    if (last_index < length) {
	        fragments.push({
	            type: 'content',
	            start_offset: last_index,
	            end_offset: length
	        });
	    }
	    return fragments;
	}

	function is_record(value) {
	    return typeof value === 'object' && value !== null;
	}
	function is_text(value) {
	    return (is_record(value) &&
	        typeof value.content === 'string' &&
	        Array.isArray(value.marks) &&
	        Array.isArray(value.annotations));
	}
	function normalize_line_endings(text) {
	    return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
	}
	function dedent_plain_text(plain_text) {
	    const lines = normalize_line_endings(plain_text).split('\n');
	    if (lines.length < 2)
	        return plain_text;
	    const non_empty_lines = lines.filter((line) => line.trim().length > 0);
	    if (non_empty_lines.length === 0)
	        return plain_text;
	    const indented_non_empty_lines = non_empty_lines.filter((line) => /^[\t ]+/.test(line));
	    const indented_line_ratio = indented_non_empty_lines.length / non_empty_lines.length;
	    if (indented_line_ratio < 0.8)
	        return plain_text;
	    const leading_whitespace_lengths = indented_non_empty_lines
	        .map((line) => line.match(/^[\t ]+/)?.[0].length || 0)
	        .filter(Boolean);
	    if (leading_whitespace_lengths.length === 0)
	        return plain_text;
	    const dedent_size = Math.min(...leading_whitespace_lengths);
	    if (dedent_size <= 0)
	        return plain_text;
	    return lines
	        .map((line) => {
	        if (line.trim().length === 0)
	            return line;
	        let removable_count = 0;
	        while (removable_count < dedent_size && removable_count < line.length) {
	            const char = line[removable_count];
	            if (char === ' ' || char === '\t') {
	                removable_count += 1;
	            }
	            else {
	                break;
	            }
	        }
	        return line.slice(removable_count);
	    })
	        .join('\n');
	}
	function split_plain_text_paragraphs(plain_text) {
	    return normalize_line_endings(plain_text)
	        .split(/\n{2,}/)
	        .map((fragment) => fragment.trim())
	        .filter(Boolean);
	}
	function normalize_plain_text_for_single_line_property(plain_text) {
	    return normalize_line_endings(plain_text).replace(/\s*\n+\s*/g, ' ');
	}
	function get_text_property_name(node_type, schema) {
	    if (!node_type)
	        return null;
	    const node_schema = schema[node_type];
	    if (!node_schema || node_schema.kind !== 'text')
	        return null;
	    if (node_schema.properties?.content?.type === 'text')
	        return 'content';
	    return (Object.entries(node_schema.properties).find(([, property_definition]) => {
	        return property_definition.type === 'text';
	    })?.[0] || null);
	}
	function get_text_content(node, schema) {
	    if (!is_record(node))
	        return null;
	    const node_type = typeof node.type === 'string' ? node.type : null;
	    const text_property_name = get_text_property_name(node_type, schema);
	    if (text_property_name && is_text(node[text_property_name])) {
	        return node[text_property_name];
	    }
	    if (is_text(node.content)) {
	        return node.content;
	    }
	    return null;
	}
	function is_text_like_node_payload(node, schema) {
	    if (!is_record(node))
	        return false;
	    if (typeof node.type === 'string' && schema[node.type]?.kind === 'text')
	        return true;
	    return !!get_text_content(node, schema);
	}
	function get_default_text_node(node_array_property_definition, schema) {
	    if (!is_record(node_array_property_definition) ||
	        node_array_property_definition.type !== 'node_array' ||
	        !Array.isArray(node_array_property_definition.node_types)) {
	        return null;
	    }
	    const default_node_type = node_array_property_definition.default_node_type;
	    if (typeof default_node_type === 'string' && schema[default_node_type]?.kind === 'text') {
	        return default_node_type;
	    }
	    return (node_array_property_definition.node_types.find((node_type) => typeof node_type === 'string' && schema[node_type]?.kind === 'text') || null);
	}
	function create_plain_text_nodes_payload(paragraph_fragments, node_type, schema) {
	    if (!Array.isArray(paragraph_fragments) || paragraph_fragments.length === 0 || !node_type) {
	        return null;
	    }
	    const text_property_name = get_text_property_name(node_type, schema);
	    if (!text_property_name)
	        return null;
	    const payload = {
	        main_nodes: [],
	        nodes: {}
	    };
	    for (let i = 0; i < paragraph_fragments.length; i++) {
	        const fragment = paragraph_fragments[i];
	        const node_id = 'fragment_' + i;
	        payload.nodes[node_id] = {
	            id: node_id,
	            type: node_type,
	            [text_property_name]: {
	                content: fragment,
	                marks: [],
	                annotations: []
	            }
	        };
	        payload.main_nodes.push(node_id);
	    }
	    return payload;
	}

	var read_methods = ['forEach', 'isDisjointFrom', 'isSubsetOf', 'isSupersetOf'];
	var set_like_methods = ['difference', 'intersection', 'symmetricDifference', 'union'];
	var inited = false;
	class SvelteSet extends Set {
		#sources = new Map();
		#version = state(0);
		#size = state(0);
		#update_version = update_version || -1;
		constructor(value) {
			super();
			if (value) {
				for (var element of value) {
					super.add(element);
				}
				this.#size.v = super.size;
			}
			if (!inited) this.#init();
		}
		#source(value) {
			return update_version === this.#update_version ? state(value) : source(value);
		}
		#init() {
			inited = true;
			var proto = SvelteSet.prototype;
			var set_proto = Set.prototype;
			for (const method of read_methods) {
				proto[method] = function (...v) {
					get$1(this.#version);
					return set_proto[method].apply(this, v);
				};
			}
			for (const method of set_like_methods) {
				proto[method] = function (...v) {
					get$1(this.#version);
					var set =  (set_proto[method].apply(this, v));
					return new SvelteSet(set);
				};
			}
		}
		has(value) {
			var has = super.has(value);
			var sources = this.#sources;
			var s = sources.get(value);
			if (s === undefined) {
				if (!has) {
					get$1(this.#version);
					return false;
				}
				s = this.#source(true);
				sources.set(value, s);
			}
			get$1(s);
			return has;
		}
		add(value) {
			if (!super.has(value)) {
				super.add(value);
				set(this.#size, super.size);
				increment(this.#version);
			}
			return this;
		}
		delete(value) {
			var deleted = super.delete(value);
			var sources = this.#sources;
			var s = sources.get(value);
			if (s !== undefined) {
				sources.delete(value);
				set(s, false);
			}
			if (deleted) {
				set(this.#size, super.size);
				increment(this.#version);
			}
			return deleted;
		}
		clear() {
			if (super.size === 0) {
				return;
			}
			super.clear();
			var sources = this.#sources;
			for (var s of sources.values()) {
				set(s, false);
			}
			sources.clear();
			set(this.#size, 0);
			increment(this.#version);
		}
		keys() {
			return this.values();
		}
		values() {
			get$1(this.#version);
			return super.values();
		}
		entries() {
			get$1(this.#version);
			return super.entries();
		}
		[Symbol.iterator]() {
			return this.keys();
		}
		get size() {
			return get$1(this.#size);
		}
	}

	class SvelteMap extends Map {
		#sources = new Map();
		#version = state(0);
		#size = state(0);
		#update_version = update_version || -1;
		constructor(value) {
			super();
			if (value) {
				for (var [key, v] of value) {
					super.set(key, v);
				}
				this.#size.v = super.size;
			}
		}
		#source(value) {
			return update_version === this.#update_version ? state(value) : source(value);
		}
		has(key) {
			var sources = this.#sources;
			var s = sources.get(key);
			if (s === undefined) {
				if (super.has(key)) {
					s = this.#source(0);
					sources.set(key, s);
				} else {
					get$1(this.#version);
					return false;
				}
			}
			get$1(s);
			return true;
		}
		forEach(callbackfn, this_arg) {
			this.#read_all();
			super.forEach(callbackfn, this_arg);
		}
		get(key) {
			var sources = this.#sources;
			var s = sources.get(key);
			if (s === undefined) {
				if (super.has(key)) {
					s = this.#source(0);
					sources.set(key, s);
				} else {
					get$1(this.#version);
					return undefined;
				}
			}
			get$1(s);
			return super.get(key);
		}
		getOrInsert(key, value) {
			if (!super.has(key)) {
				this.set(key, value);
			}
			return  (this.get(key));
		}
		getOrInsertComputed(key, callbackFn) {
			if (!super.has(key)) {
				this.set(key, callbackFn(key));
			}
			return  (this.get(key));
		}
		set(key, value) {
			var sources = this.#sources;
			var s = sources.get(key);
			var prev_res = super.get(key);
			var res = super.set(key, value);
			var version = this.#version;
			if (s === undefined) {
				s = this.#source(0);
				sources.set(key, s);
				set(this.#size, super.size);
				increment(version);
			} else if (prev_res !== value) {
				increment(s);
				var v_reactions = version.reactions === null ? null : new Set(version.reactions);
				var needs_version_increase =
					v_reactions === null ||
					!s.reactions?.every((r) =>
						 (v_reactions).has(r)
					);
				if (needs_version_increase) {
					increment(version);
				}
			}
			return res;
		}
		delete(key) {
			var sources = this.#sources;
			var s = sources.get(key);
			var res = super.delete(key);
			if (s !== undefined) {
				sources.delete(key);
				set(s, -1);
			}
			if (res) {
				set(this.#size, super.size);
				increment(this.#version);
			}
			return res;
		}
		clear() {
			if (super.size === 0) {
				return;
			}
			super.clear();
			var sources = this.#sources;
			set(this.#size, 0);
			for (var s of sources.values()) {
				set(s, -1);
			}
			increment(this.#version);
			sources.clear();
		}
		#read_all() {
			get$1(this.#version);
			var sources = this.#sources;
			if (this.#size.v !== sources.size) {
				for (var key of super.keys()) {
					if (!sources.has(key)) {
						var s = this.#source(0);
						sources.set(key, s);
					}
				}
			}
			for ([, s] of this.#sources) {
				get$1(s);
			}
		}
		keys() {
			get$1(this.#version);
			return super.keys();
		}
		values() {
			this.#read_all();
			return super.values();
		}
		entries() {
			this.#read_all();
			return super.entries();
		}
		[Symbol.iterator]() {
			return this.entries();
		}
		get size() {
			get$1(this.#size);
			return super.size;
		}
	}

	const OVERSCAN_PX = 500;
	const EDGE_TOLERANCE_PX = 10;
	class VisibilityRegistry {
		#array_indices = new Map();
		edge_map = new SvelteMap();
		#io = null;
		#view_io = null;
		#array_ro = null;
		#registered_paths = new Map();
		#path_owners = new Map();
		#near_nodes = new Set();
		#array_els = new Set();
		#array_owners = new Map();
		view_classes = true;
		visibility_culling = true;
		start() {
			if (typeof window === 'undefined') return;
			if (this.visibility_culling && !this.#io) {
				this.#io = new IntersectionObserver((entries) => this.#process_near(entries), { rootMargin: `${OVERSCAN_PX}px`, threshold: [0] });
			}
			if (this.view_classes && !this.#view_io) {
				this.#view_io = new IntersectionObserver((entries) => this.#process_view(entries), { threshold: [0, 1] });
			}
			if (!this.#array_ro) {
				this.#array_ro = new ResizeObserver((entries) => {
					for (const entry of entries) this.sync_edge_state(entry.target);
				});
			}
		}
		stop() {
			this.#io?.disconnect();
			this.#io = null;
			this.#view_io?.disconnect();
			this.#view_io = null;
			this.#array_ro?.disconnect();
			this.#array_ro = null;
			this.#registered_paths.clear();
			this.#path_owners.clear();
			this.#near_nodes.clear();
			this.#array_els.clear();
			this.#array_owners.clear();
			this.edge_map.clear();
			for (const set of this.#array_indices.values()) set.clear();
		}
		get_array_indices(array_path_str) {
			let set = this.#array_indices.get(array_path_str);
			if (!set) {
				set = new SvelteSet();
				this.#array_indices.set(array_path_str, set);
			}
			return set;
		}
		track_node(path) {
			return (el) => {
				this.#register_node(el, path);
				return () => this.#unregister_node(el, path);
			};
		}
		track_array(path) {
			return (el) => {
				this.start();
				this.#array_els.add(el);
				this.#array_owners.set(path, el);
				this.#array_ro?.observe(el);
				this.sync_edge_state(el);
				return () => {
					this.#array_els.delete(el);
					this.#array_ro?.unobserve(el);
					untrack(() => {
						if (this.#array_owners.get(path) === el) {
							this.#array_owners.delete(path);
							this.edge_map.delete(path);
						}
					});
				};
			};
		}
		has_array(el) {
			return this.#array_els.has(el);
		}
		sync_all_edge_states() {
			for (const el of this.#array_els) {
				if (el.isConnected) this.sync_edge_state(el);
			}
		}
		#register_node(el, path) {
			this.start();
			untrack(() => {
				this.#registered_paths.set(el, path);
				this.#path_owners.set(path, el);
				this.#io?.observe(el);
				this.#view_io?.observe(el);
				const needs_rect = this.visibility_culling || this.view_classes;
				const bcr = needs_rect ? el.getBoundingClientRect() : null;
				const vh = window.innerHeight;
				const vw = window.innerWidth;
				const is_near = !this.visibility_culling || bcr.bottom > -OVERSCAN_PX && bcr.top < vh + OVERSCAN_PX && bcr.right > -OVERSCAN_PX && bcr.left < vw + OVERSCAN_PX;
				if (is_near) this.#add_near_node(el, path);
				if (this.view_classes) {
					const in_viewport = bcr.bottom > 0 && bcr.top < vh && bcr.right > 0 && bcr.left < vw;
					this.#apply_view_classes(el, in_viewport, bcr, vh);
				}
			});
		}
		#unregister_node(el, path) {
			this.#registered_paths.delete(el);
			this.#near_nodes.delete(el);
			this.#io?.unobserve(el);
			this.#view_io?.unobserve(el);
			untrack(() => {
				if (this.#path_owners.get(path) === el) {
					this.#path_owners.delete(path);
					const split = this.#split_path(path);
					if (split) this.#array_indices.get(split.array_path)?.delete(split.index);
				}
			});
		}
		#add_near_node(el, path) {
			this.#near_nodes.add(el);
			const split = this.#split_path(path);
			if (split) this.get_array_indices(split.array_path).add(split.index);
		}
		#remove_near_node(el, path) {
			this.#near_nodes.delete(el);
			if (this.#path_owners.get(path) !== el) return;
			const split = this.#split_path(path);
			if (split) this.#array_indices.get(split.array_path)?.delete(split.index);
		}
		sync_edge_state(array_el) {
			if (!array_el) return false;
			const path = array_el.dataset.path;
			if (!path) return false;
			const style = getComputedStyle(array_el);
			const clips_x = style.overflowX !== 'visible';
			const clips_y = style.overflowY !== 'visible';
			let first = true;
			let last = true;
			if (clips_x) {
				const sl = array_el.scrollLeft;
				first = sl <= EDGE_TOLERANCE_PX;
				last = sl + array_el.clientWidth >= array_el.scrollWidth - EDGE_TOLERANCE_PX;
			}
			if (clips_y) {
				const st = array_el.scrollTop;
				first = first && st <= EDGE_TOLERANCE_PX;
				last = last && st + array_el.clientHeight >= array_el.scrollHeight - EDGE_TOLERANCE_PX;
			}
			return untrack(() => {
				const prev = this.edge_map.get(path);
				if (prev && prev.first === first && prev.last === last) return false;
				this.edge_map.set(path, { first, last });
				return true;
			});
		}
		#apply_view_classes(el, in_viewport, bcr, vh) {
			const cl = el.classList;
			cl.toggle('in-view', in_viewport);
			if (in_viewport) {
				cl.add('seen');
				const top_clipped = bcr.top < -0.5;
				const bottom_clipped = bcr.bottom > vh + 0.5;
				cl.toggle('fully-in-view', !top_clipped && !bottom_clipped);
				cl.toggle('visible-top', !top_clipped && bottom_clipped);
				cl.toggle('visible-bottom', top_clipped && !bottom_clipped);
			} else {
				cl.remove('fully-in-view', 'visible-top', 'visible-bottom');
			}
		}
		#split_path(path) {
			const sep = path.lastIndexOf(PATH_SEPARATOR);
			if (sep < 0) return null;
			const index = parseInt(path.slice(sep + PATH_SEPARATOR.length), 10);
			if (Number.isNaN(index)) return null;
			return { array_path: path.slice(0, sep), index };
		}
		#process_near(entries) {
			for (const entry of entries) {
				const el = entry.target;
				const path = this.#registered_paths.get(el);
				if (!path || !el.isConnected) continue;
				const is_near = entry.isIntersecting;
				if (is_near === this.#near_nodes.has(el)) continue;
				if (is_near) this.#add_near_node(el, path); else this.#remove_near_node(el, path);
			}
		}
		#process_view(entries) {
			const vh = window.innerHeight;
			for (const entry of entries) {
				const el = entry.target;
				if (!this.#registered_paths.has(el) || !el.isConnected) continue;
				this.#apply_view_classes(el, entry.isIntersecting, entry.boundingClientRect, vh);
			}
		}
	}
	function create_node_visibility(svedit) {
		const registry = new VisibilityRegistry();
		registry.view_classes = svedit.session?.config?.view_classes !== false;
		registry.visibility_culling = svedit.session?.config?.visibility_culling !== false;
		svedit.visibility_registry = registry;
		user_effect(() => {
			if (typeof window === 'undefined') return;
			registry.start();
			const pending_scroll_arrays = new Set();
			let scroll_raf = 0;
			function flush_scroll_sync() {
				scroll_raf = 0;
				for (const arr of pending_scroll_arrays) {
					if (arr.isConnected) registry.sync_edge_state(arr);
				}
				pending_scroll_arrays.clear();
			}
			function on_scroll(event) {
				const target = event.target;
				const arr = target?.closest?.('[data-type="node_array"]');
				if (!arr || !registry.has_array(arr)) return;
				pending_scroll_arrays.add(arr);
				if (!scroll_raf) scroll_raf = requestAnimationFrame(flush_scroll_sync);
			}
			document.addEventListener('scroll', on_scroll, { capture: true, passive: true });
			return () => {
				document.removeEventListener('scroll', on_scroll, true);
				cancelAnimationFrame(scroll_raf);
				pending_scroll_arrays.clear();
				registry.stop();
			};
		});
		user_effect(() => {
			if (typeof window === 'undefined') return;
			svedit.session.doc;
			svedit.editable;
			let cancelled = false;
			tick().then(() => {
				if (!cancelled) registry.sync_all_edge_states();
			});
			return () => {
				cancelled = true;
			};
		});
	}
	function should_position_gap(near, edge_state, offset, is_last, empty) {
		if (!near) return false;
		if (empty) {
			return near.has(0);
		}
		if (offset === 0) {
			if (!near.has(0)) return false;
			return edge_state?.first === true;
		}
		if (is_last) {
			if (!near.has(offset - 1)) return false;
			return edge_state?.last === true;
		}
		return near.has(offset - 1) && near.has(offset);
	}

	var root$D = from_html(`<div class="selected-property-overlay svelte-ozckc"></div>`);
	var root_1$q = from_html(`<div class="selected-node-overlay svelte-ozckc"></div>`);
	var root_2$k = from_html(`<!> <!>`, 1);

	const $$css$o = {
		hash: 'svelte-ozckc',
		code: '.selected-node-overlay.svelte-ozckc,\n	.selected-property-overlay.svelte-ozckc {\n		/* Selection frame: a single 1px outline, offset -0.5px so the\n		   hairline centers on the node\'s edge and neighboring frames merge\n		   into one shared line. Alternatives tried and rejected:\n		   - Plain 1px border: adjacent selected nodes stack their borders\n		     into a 2px seam between them, which looks ugly.\n		   - Thick translucent frame (8px border) plus an inner hairline\n		     outline: multiple nested lines take more cognitive effort to\n		     parse than a single line.\n		   - Inset box-shadow rings (1px stroke + 8px translucent): same\n		     layered-frame look, same objection.\n		   Performance note: outlines don\'t participate in layout, so\n		   selection changes can\'t trigger reflows. */position:absolute;background:var(--editing-muted);outline:1px solid var(--editing);outline-offset:-0.5px;border-radius:1px;top:anchor(top);left:anchor(left);bottom:anchor(bottom);right:anchor(right);pointer-events:none;z-index:12;}'
	};

	function NodeSelectionMarkers($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$o);

		const svedit = getContext('svedit');
		let selected_node_paths = user_derived(get_selected_node_paths);

		function get_selected_node_paths() {
			const paths = [];
			const selection = svedit.session.selection;

			if (!selection) return;
			if (selection.type !== 'node' || selection.anchor_offset === selection.focus_offset) return;

			const start = Math.min(selection.anchor_offset, selection.focus_offset);
			const end = Math.max(selection.anchor_offset, selection.focus_offset);

			for (let index = start; index < end; index++) {
				paths.push([...selection.path, index]);
			}

			return paths;
		}

		var fragment = root_2$k();
		var node = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var div = root$D();

				template_effect(($0) => set_style(div, `position-anchor: --${$0 ?? ''};`), [() => serialize_path(svedit.session.selection.path)]);
				append($$anchor, div);
			};

			if_block(node, ($$render) => {
				if (svedit.session.selection?.type === 'property') $$render(consequent);
			});
		}

		var node_1 = sibling(node, 2);

		{
			var consequent_1 = ($$anchor) => {
				var fragment_1 = comment();
				var node_2 = first_child(fragment_1);

				each(node_2, 17, () => get$1(selected_node_paths), (path) => serialize_path(path), ($$anchor, path) => {
					var div_1 = root_1$q();

					template_effect(($0) => set_style(div_1, `position-anchor: --${$0 ?? ''};`), [() => serialize_path(get$1(path))]);
					append($$anchor, div_1);
				});

				append($$anchor, fragment_1);
			};

			if_block(node_1, ($$render) => {
				if (get$1(selected_node_paths)) $$render(consequent_1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	var root_1$p = from_html(`<div><!> <!> <div><!></div></div>`);

	const $$css$n = {
		hash: 'svelte-1fkh1fs',
		code: '.svedit-canvas.svelte-1fkh1fs {caret-color:var(--editing);caret-shape:bar;\n		/* Default to vertical/ column flow with: --row: 0; (the most common case)\n		Prevents silent failures when developers forget to set the row property in their top level node component.\n		TODO: Warn developers in dev mode via console if they forget to set the --row property and use a different flow.*/--row: 0;&:focus {outline:none;}}\n\n	/* Selection paint — wrapped in :where() so consumers can override with\n	   a plain `::selection` rule. Svelte still adds the scope hash inside\n	   the :where(), but the wrapper zeroes its specificity contribution.\n	   Final specificity is just (0,0,1), trivially beatable. */:where(.svedit-canvas.svelte-1fkh1fs) ::selection {background:var(--editing-muted);}\n\n	@media not (pointer: coarse) {.svedit-canvas.hide-selection.svelte-1fkh1fs {caret-color:transparent;}\n	}\n\n	/* When the caret is in a node gap we never want to see the caret */.svedit-canvas.node-caret.svelte-1fkh1fs,\n	.svedit-canvas.property-selection.svelte-1fkh1fs {caret-color:transparent;}\n\n	@media not (pointer: coarse) {\n		@supports (anchor-name: --test) {.svedit-canvas.hide-selection.svelte-1fkh1fs ::selection {background:transparent;}\n		}\n	}'
	};

	function Svedit($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$n);

		let session = prop($$props, 'session', 7),
			editable = prop($$props, 'editable', 15, false),
			autocapitalize = prop($$props, 'autocapitalize', 3, 'on'),
			spellcheck = prop($$props, 'spellcheck', 3, 'true');

		let canvas_el;
		let root_node = user_derived(() => session().get($$props.path));
		let Overlays = user_derived(() => session().config.system_components?.overlays);
		let NodeSelectionMarkers$1 = user_derived(() => session().config.system_components?.node_selection_markers ?? NodeSelectionMarkers);
		let RootComponent = user_derived(() => session().config.node_components[get$1(root_node).type]);
		let is_composing = state(false);
		let canvas_focused = state(false);
		let before_composition_selection = null;

		// Selection restoration and selection revealing are separate concerns.
		// DOM changes (for example, toggling an annotation) can require rebuilding
		// the native selection even when the logical selection did not move. Keep
		// the last selection rendered while focused so those rebuilds do not also
		// move the viewport.
		let last_rendered_selection_snapshot = null;

		// Set by onselectionchange before it commits a DOM-derived selection
		// to the model. render_selection consumes-and-clears it to skip
		// rerender on DOM-driven changes (the DOM is already in place).
		let selection_source_is_dom = false;

		// let is_mobile = $derived(is_mobile_browser());
		// let is_chrome_desktop = $derived(is_chrome_desktop_browser());
		/** Expose function so parent can call it */
		const context = {
			get session() {
				return session();
			},

			get editable() {
				return editable();
			},

			set editable(value) {
				editable(value);
			},

			get is_composing() {
				return get$1(is_composing);
			},

			get canvas_el() {
				return canvas_el;
			},

			get canvas_focused() {
				return get$1(canvas_focused);
			},
			focus_canvas
		};

		setContext('svedit', context);
		create_node_visibility(context);

		user_effect(() => {
			check_duplicate_paths();
		});

		function check_duplicate_paths() {
			if (!canvas_el) return;

			const mounted_paths = Object.create(null);

			for (const element of canvas_el.querySelectorAll('[data-path]')) {
				if (element.closest('.svedit-canvas') !== canvas_el) continue;

				const path_str = element.getAttribute('data-path');

				if (!path_str) continue;

				if (mounted_paths[path_str]) {
					console.warn(`[svedit] Path "${path_str}" is mounted more than once. Within a single Svedit document, each path may be mounted exactly once. To render shared content in multiple places (e.g. header + footer nav), use distinct node_arrays or separate Svedit instances.`);
				}

				mounted_paths[path_str] = true;
			}
		}

		// Get KeyMapper from context (may be undefined if not provided)
		const key_mapper = getContext('key_mapper');

		// Initialize commands and keymap on the session
		user_effect(() => {
			session().initialize_commands(context);
		});

		/**
		 * @param {InputEvent} event
		 */
		async function onbeforeinput(event) {
			// console.log(`onbeforeinput: ${event.inputType}, data: "${event.data}", isComposing: ${event.isComposing}`, event);
			if (event.inputType === 'historyUndo' && get$1(is_composing)) {
				// Let the historyundo event pass through (when triggered from within oncompositionend)
				return;
			}

			// Sometimes the part that should be replaced is not the same as the current DOM selection
			// that's why we look into event.getTargetRanges()[0] if it exists.
			let target_selection;

			if (event.getTargetRanges?.()?.[0]) {
				target_selection = __get_text_selection_from_dom(event.getTargetRanges()[0]);
			}

			// While composing, Svedit does nothing and lets the oncompositionend
			// event handle the final replacement.
			if (event.isComposing) {
				// NOTE: We only capture the initial selection right after the composition started
				// We're not interested in the target selections during the composition.
				if (!before_composition_selection) {
					before_composition_selection = target_selection;
				}

				return;
			}

			// NOTE: in cases we can't reliably map event.getTargetRanges()[0] to a session selection,
			// the original session.selection is used.
			if (target_selection) {
				session().selection = target_selection;
			}

			// Only take input when in a valid text selection inside the canvas
			if (!canvas_el?.contains(document.activeElement)) {
				event.preventDefault();

				return;
			}

			if (event.inputType === 'formatBold' && session().selection?.type === 'text') {
				session().apply(session().tr.toggle_mark('strong'));
				event.preventDefault();
				event.stopPropagation();
			}

			if (event.inputType === 'formatItalic' && session().selection?.type === 'text') {
				session().apply(session().tr.toggle_mark('emphasis'));
				event.preventDefault();
				event.stopPropagation();
			}

			// NOTE: underline doesn't make much sense as a semantic mark,
			// so we rewire `cmd + u` to toggle highlights
			if (event.inputType === 'formatUnderline' && session().selection?.type === 'text') {
				session().apply(session().tr.toggle_mark('highlight'));
				event.preventDefault();
				event.stopPropagation();
			}

			if ([
				'deleteContentBackward',
				'deleteWordBackward',
				'deleteContent'
			].includes(event.inputType)) {
				session().apply(session().tr.delete_selection('backward'));
				event.preventDefault();
				event.stopPropagation();

				return;
			}

			if (['deleteContentForward', 'deleteWordForward'].includes(event.inputType)) {
				session().apply(session().tr.delete_selection('forward'));
				event.preventDefault();
				event.stopPropagation();

				return;
			}

			// For now I reject drag+drop text movements.
			// TODO: If I want to support those, I need to handle them in such a way that
			// you can drag from one text property to another too.
			if (event.inputType === 'deleteByDrag' || event.inputType === 'insertFromDrop') {
				event.preventDefault();

				return;
			}

			// Insert the character, unless there is none.
			let inserted_text = event.data;

			// Sometimes (e.g. for replacements) the inserted_text is available via
			// event.dataTransfer, not event.data
			if (!inserted_text && event.dataTransfer) {
				inserted_text = event.dataTransfer?.getData('text/plain');
			}

			// Skip, if there's no inserted_text at all
			if (!inserted_text) {
				event.preventDefault();

				return;
			}

			const tr = session().tr;

			tr.insert_text(inserted_text);
			session().apply(tr, { batch: true });
			event.preventDefault();
		}

		/**
		 * Handles composition start events for input methods like dead keys
		 * This occurs when user starts typing a composed character (e.g., backtick for accents)
		 */
		function oncompositionstart(/*event*/) {
			// console.log('DEBUG: oncompositionstart', event.data);
			if (session().selection.type !== 'text') {
				// Remove all ranges - completely clears the selection
				window.getSelection()?.removeAllRanges();

				// Restore
				setTimeout(
					() => {
						render_selection();
					},
					0
				);

				return;
			}

			// Disable keydown event handling during composition. This way, you can confirm
			// a diacritic (a->ä) with ENTER without causing a line break.
			key_mapper.skip_onkeydown = true;

			set(is_composing, true);

			return;
		}

		/**
		 * Handles composition end events for input methods like dead keys
		 * This occurs when composition is complete (e.g., after typing 'a' following backtick to get 'à')
		 */
		function oncompositionend(event) {
			// console.log('DEBUG: oncompositionend, insert:', event.data, event);
			if (!canvas_el?.contains(document.activeElement)) return;

			if (session().selection?.type === 'text') {
				// We need to remember the user's selection, as it might have changed in the process
				// of finishing a composition. For instance, the user might have selected a different
				// part of the text while composing.
				const user_selection = __get_selection_from_dom();

				// HACK: In order to restore the DOM state from before composition, we just run contenteditable's
				// native undo command. Then the DOM will be in sync again with the editor's internal state.
				document.execCommand('undo', false, null);

				// Firefox may not undo native composition DOM. If the composed text is
				// still present, remove it manually before applying the Svedit transaction.
				__remove_native_composition_text(before_composition_selection, event.data);

				// Set the selection to where the user initiated the composition, make changes, and apply.
				// NOTE: We need to check for valid selection here, as there is a rare race condition
				// where the user had no text selection at the start of composition.
				if (before_composition_selection) {
					session().selection = before_composition_selection;

					// console.log('event.data', event.data);
					const tr = session().tr;

					tr.insert_text(event.data);
					session().apply(tr);

					// Recover user selection after composition. This assumes that document positions of natively
					// modified DOM (before transaction applied) are equal to the positions after the transaction.
					session().selection = user_selection;
				}

				// NOTE: We need a little timeout to nudge Safari into not handling the
				// ENTER press when confirming a diacritic
				setTimeout(
					() => {
						key_mapper.skip_onkeydown = false;
						set(is_composing, false);
					},
					100
				);
			}

			// Reset before_composition_selection, so we are ready for capturing the starting selection
			// of the next composition.
			before_composition_selection = null;

			return;
		}

		// Map DOM selection to internal model
		function onselectionchange() {
			if (!editable()) return;
			if (!get$1(canvas_focused)) return;
			if (get$1(is_composing)) return;

			const dom_selection = window.getSelection();

			if (!dom_selection.rangeCount) return;

			// Only handle selection changes if selection is within the canvas
			const range = dom_selection.getRangeAt(0);

			if (!canvas_el?.contains(range.commonAncestorContainer)) return;

			let selection = __get_selection_from_dom();

			if (selection) {
				// Avoid assigning a new object reference when the selection is
				// structurally identical — prevents a redundant $effect cycle
				// (render_selection → scrollIntoView) on every DOM layout change.
				if (JSON.stringify(selection) === JSON.stringify(session().selection)) return;

				selection_source_is_dom = true;
				session().selection = selection;
			}
		}

		/**
		 * Creates HTML clipboard format with embedded svedit data
		 * @param {Object} json_data - The svedit data to embed
		 * @param {string} fallback_html - HTML for cross-app compatibility
		 * @returns {string} HTML with embedded svedit data
		 */
		function create_svedit_html_format(json_data, fallback_html) {
			// Use encodeURIComponent to handle Unicode, then base64 encode
			const json_string = JSON.stringify(json_data);

			const encoded_data = btoa(encodeURIComponent(json_string));

			return `<meta charset="utf-8">
<div>
  <span data-svedit="${encoded_data}"></span>
</div>
${fallback_html}`;
		}

		/**
		 * Extracts svedit data from HTML clipboard format
		 * @param {string} html - HTML content from clipboard
		 * @returns {Object|null} Parsed svedit data or null if not found
		 */
		function extract_svedit_data_from_html(html) {
			const svedit_regex = /data-svedit="([^"]+)"/;
			const match = html.match(svedit_regex);

			if (match && match[1]) {
				try {
					// Decode base64, then decode URI component to handle Unicode
					const base64_decoded = atob(match[1]);

					const decoded_data = decodeURIComponent(base64_decoded);

					return JSON.parse(decoded_data);
				} catch(e) {
					console.warn('Failed to decode svedit data from HTML:', e);

					return null;
				}
			}

			return null;
		}

		/**
		 * Default node exporter for nodes without specific exporters
		 * @param {Object} node - Node object
		 * @returns {string} HTML representation
		 */
		function default_node_html_exporter(node, session, html_exporters) {
			let html = '';
			const node_schema = session.schema[node.type];

			for (const [prop_name, prop_value] of Object.entries(node)) {
				if (prop_name === 'id' || prop_name === 'type') continue;

				const property_definition = node_schema.properties[prop_name];

				// Check if this is a text property.
				if (property_definition.type === 'text') {
					const text_content = prop_value.content;

					if (text_content.trim()) {
						html += `<p>${text_content}</p>`;
					}
				} else if (property_definition.type === 'node_array') {
					for (const child_id of prop_value.nodes) {
						const child = session.get(child_id);
						const child_exporter = html_exporters[child.type] || default_node_html_exporter;

						html += child_exporter(child, session, html_exporters);
					}
				}
			}

			return html;
		}

		function default_node_plain_text_exporter(node) {
			let plain_text = '';

			for (const [prop_name, prop_value] of Object.entries(node)) {
				if (prop_name === 'id' || prop_name === 'type') continue;

				// Check if this is a text property value.
				if (typeof prop_value === 'object' && prop_value !== null && typeof prop_value.content === 'string') {
					const text_content = prop_value.content;

					if (text_content.trim()) {
						plain_text += `${text_content.trim()}\n\n`;
					}
				}
			}

			return plain_text;
		}

		/**
		 * Exports nodes to HTML using document config exporters
		 * @param {Object[]} nodes - Array of node objects
		 * @returns {string} HTML representation
		 */
		function export_html(nodes) {
			let html = '';

			for (const node of nodes) {
				const html_exporters = session().config.html_exporters || {};

				if (html_exporters[node.type]) {
					// Use custom exporter for this node type
					html += html_exporters[node.type](node, session(), html_exporters);
				} else {
					// Use default exporter
					html += default_node_html_exporter(node, session(), html_exporters);
				}
			}

			return html;
		}

		function export_plain_text(nodes) {
			let plain_text = '';

			for (const node of nodes) {
				plain_text += default_node_plain_text_exporter(node);
			}

			return plain_text.trim();
		}

		/**
		 * @param {ClipboardEvent} event
		 * @param {boolean} delete_selection - used by oncut()
		 */
		function oncopy(event, delete_selection = false) {
			// Only handle copy events if editable and focus is within the canvas
			if (!editable()) return;

			if (!canvas_el?.contains(document.activeElement)) return;

			event.preventDefault();
			event.stopPropagation();

			let plain_text, text, html;

			if (session().selection?.type === 'text') {
				plain_text = session().get_selected_plain_text();
				text = session().get_selected_text();

				const fallback_html = `<span>${text.content}</span>`;

				// console.log('Text copy:', {
				// 	text,
				// 	plain_text,
				// 	html
				// });
				html = create_svedit_html_format(text, fallback_html);
			} else if (session().selection?.type === 'node') {
				const json_data = session().get_selected_annotated_nodes();
				const { nodes, main_nodes } = json_data;

				// console.log('Node copy:', {
				// 	selected_nodes,
				// 	nodes,
				// 	total_nodes: Object.keys(nodes).length,
				// 	operation: delete_selection ? 'cut' : 'copy'
				// });
				// Generate fallback HTML for cross-app compatibility
				const selected_node_objects = main_nodes.map((id) => nodes[id]);

				const fallback_html = export_html(selected_node_objects);

				// Create HTML with embedded svedit data
				html = create_svedit_html_format(json_data, fallback_html);

				// Generate plain text representation
				plain_text = export_plain_text(selected_node_objects);
			} else if (session().selection?.type === 'property') {
				const property_definition = session().inspect(session().selection.path);
				const value = session().get(session().selection.path);

				const json_data = {
					kind: 'property',
					name: property_definition.name,
					type: property_definition.type,
					value
				};

				html = create_svedit_html_format(json_data, `<span>${value}</span>`);
				plain_text = String(value);
			}

			// Write to clipboard using event.clipboardData
			try {
				event.clipboardData?.setData('text/plain', plain_text || '');
				event.clipboardData?.setData('text/html', html || '');
			} catch(err) {
				console.error('Failed to copy data: ', err);
			}

			if (delete_selection) {
				session().apply(session().tr.delete_selection());
			}
		}

		function oncut(event) {
			if (!editable()) return;

			oncopy(event, true);
		}

		/**
		 * @returns {NodeSelection|null}
		 */
		function get_root_node_insert_caret() {
			const root_node = session().get($$props.path);
			const root_schema = root_node ? session().schema[root_node.type] : null;

			if (!root_schema?.properties) return null;

			const preferred_property_name = root_schema.properties.body?.type === 'node_array'
				? 'body'
				: Object.entries(root_schema.properties).find(([, property_definition]) => {
					return property_definition.type === 'node_array';
				})?.[0];

			if (!preferred_property_name) return null;

			const node_array_path = [...$$props.path, preferred_property_name];
			const node_array = session().get(node_array_path);

			if (!node_array || !Array.isArray(node_array.nodes)) return null;

			return {
				type: 'node',
				path: node_array_path,
				anchor_offset: node_array.nodes.length,
				focus_offset: node_array.nodes.length
			};
		}

		/**
		 * @param {Selection|null} [selection]
		 * @returns {NodeSelection|null}
		 */
		function get_target_node_insert_caret(selection = session().selection) {
			if (selection?.type === 'node') {
				return selection;
			}

			const next_node_insert_caret = session().get_next_node_insert_caret(selection);

			if (next_node_insert_caret?.type === 'node') {
				return next_node_insert_caret;
			}

			return get_root_node_insert_caret();
		}

		/**
		 * @param {Selection|null} [selection]
		 * @returns {NodeSelection|null}
		 */
		function get_node_insert_caret_after_text_selection(selection = session().selection) {
			if (selection?.type !== 'text') return null;

			const node_index = selection.path.at(-2);

			return {
				type: 'node',
				path: selection.path.slice(0, -2),
				anchor_offset: node_index + 1,
				focus_offset: node_index + 1
			};
		}

		/**
		 * Attempts to paste JSON data as a node at the current selection.
		 *
		 * @param {string|object} pasted_json - The JSON data to paste, either as a string or parsed object
		 * @param {Selection} [selection] - Optional selection (node caret) where the payload should be pasted
		 * @returns {boolean} True if the paste operation was successful, false otherwise
		 */
		function try_node_paste(pasted_json, selection) {
			const { nodes, main_nodes, marks = [], annotations = [] } = pasted_json || {};

			if (!nodes || !main_nodes?.length) return false;

			let tr = session().tr;

			if (selection) {
				tr.set_selection(selection);
			}

			if (tr.selection?.type !== 'node') return false;

			const property_definition = session().inspect(tr.selection.path);

			if (property_definition?.type !== 'node_array') return false;

			const default_text_node_type = get_default_text_node(property_definition, session().schema);
			const target_text_property_name = get_text_property_name(default_text_node_type, session().schema);
			const nodes_to_insert = [];
			let rejected = false;

			for (const node_id of main_nodes) {
				const node = nodes[node_id];

				if (!node) {
					rejected = true;

					break;
				}

				if (!property_definition.node_types.includes(node.type)) {
					const text_content = get_text_content(node, session().schema);

					if (is_text_like_node_payload(node, session().schema) && default_text_node_type && target_text_property_name) {
						const new_node_id = tr.build('the_node', {
							the_node: {
								id: 'the_node',
								type: default_text_node_type,
								[target_text_property_name]: text_content || { content: '', marks: [], annotations: [] }
							}
						});

						nodes_to_insert.push(new_node_id);
					} else {
						rejected = true;

						break;
					}
				} else {
					const new_node_id = tr.build(node_id, nodes);

					nodes_to_insert.push(new_node_id);
				}
			}

			if (!rejected) {
				tr.insert_nodes(nodes_to_insert, marks, annotations, nodes);
				session().apply(tr);

				return true;
			}

			if (tr.selection.path.length >= 2) {
				const next_node_insert_caret = session().get_next_node_insert_caret(tr.selection);

				if (next_node_insert_caret) {
					return try_node_paste(pasted_json, next_node_insert_caret);
				}
			}

			return false;
		}

		async function onpaste(event) {
			// Only handle paste events if editable and focus is within the canvas
			if (!editable()) return;

			if (!canvas_el?.contains(document.activeElement)) return;

			event.preventDefault();

			let plain_text, pasted_json, pasted_media = [];

			// NOTE: For some reason, await navigator.clipboard.read()
			const clipboard_items = event.clipboardData?.items || [];

			for (const item of clipboard_items || []) {
				if (item.type.startsWith('image/') || item.type.startsWith('video/') || item.type.startsWith('audio/')) {
					const blob = item.getAsFile();
					const data_url = URL.createObjectURL(blob);

					pasted_media.push({ blob, data_url, type: item.type, size: blob.size });
				}
			}

			if (pasted_media.length > 0) {
				const handle_media_paste = session().config.handle_media_paste || session().config.handle_image_paste;

				pasted_json = await handle_media_paste(session(), pasted_media);

				// NOTE: If no pasted_json is returned from the custom handler, we assume that content creation has been
				// handled inside handle_media_paste already.
				if (!pasted_json) return;
			} else {
				// First try to extract svedit data from HTML format
				try {
					const html_content = event.clipboardData?.getData('text/html');

					if (html_content) {
						pasted_json = extract_svedit_data_from_html(html_content);
					}
				} catch {
					// No HTML format available or failed to extract svedit data
					pasted_json = undefined;
				}

				try {
					plain_text = event.clipboardData?.getData('text/plain');
				} catch(e) {
					console.error('Failed to paste any content:', e);
				}

				// Try to construct a node payload from plain text when applicable
				if (!pasted_json && typeof plain_text === 'string') {
					plain_text = normalize_line_endings(plain_text);
					plain_text = dedent_plain_text(plain_text);

					const plain_text_fragments = split_plain_text_paragraphs(plain_text);
					const has_multiple_paragraphs = plain_text_fragments.length > 1;

					if (session().selection?.type === 'text') {
						const property_definition = session().inspect(session().selection.path);

						if (property_definition?.type === 'text' && !property_definition.allow_newlines) {
							plain_text = normalize_plain_text_for_single_line_property(plain_text);
						}

						const owner_node = session().get(session().selection.path.slice(0, -1));
						const owner_is_text_node = owner_node && session().kind(owner_node) === 'text';

						if (owner_is_text_node && has_multiple_paragraphs) {
							const node_array_property_definition = session().inspect(session().selection.path.slice(0, -2));
							const default_text_node_type = get_default_text_node(node_array_property_definition, session().schema);
							const node_insert_caret = get_node_insert_caret_after_text_selection(session().selection);
							const plain_text_nodes_payload = create_plain_text_nodes_payload(plain_text_fragments, default_text_node_type, session().schema);

							if (node_insert_caret && plain_text_nodes_payload) {
								const did_paste_nodes = try_node_paste(plain_text_nodes_payload, node_insert_caret);

								if (did_paste_nodes) {
									return;
								}
							}
						}
					} else {
						const target_node_insert_caret = get_target_node_insert_caret(session().selection);

						if (target_node_insert_caret) {
							const node_array_property_definition = session().inspect(target_node_insert_caret.path);
							const default_text_node_type = get_default_text_node(node_array_property_definition, session().schema);

							pasted_json = create_plain_text_nodes_payload(plain_text_fragments, default_text_node_type, session().schema);
						}
					}
				}
			}

			// console.log('plain_text', plain_text);
			// console.log('pasted_json', pasted_json);
			if (pasted_json?.main_nodes && session().selection?.type === 'node') {
				// Paste nodes at a node selection
				try_node_paste(pasted_json);
			} else if (pasted_json?.kind === 'property' && session().selection?.type === 'property') {
				const property_definition = session().inspect(session().selection.path);

				if (property_definition.type === pasted_json.type) {
					if (property_definition.type === 'node') {
						const tr = session().tr;

						const new_id = tr.build('some_new_node_id', {
							some_new_node_id: { ...pasted_json.value, id: 'some_new_node_id' }
						});

						tr.set(session().selection.path, new_id);
						session().apply(tr);
					} else {
						// we assume that we have a value type for the property (string, number)
						session().apply(session().tr.set(session().selection.path, pasted_json.value));
					}
				}
			} else if (session().selection?.type === 'text' && pasted_json?.content) {
				// Paste text at a text selection
				session().apply(session().tr.insert_text(pasted_json.content, pasted_json.marks, pasted_json.annotations, pasted_json.nodes));
			} else if (session().selection?.type === 'text' && pasted_json?.main_nodes?.length === 1 && is_text_like_node_payload(pasted_json?.nodes[pasted_json.main_nodes[0]], session().schema)) {
				// Paste a single text node, at a text caret
				const text_property = get_text_content(pasted_json.nodes[pasted_json.main_nodes[0]], session().schema);

				if (text_property) {
					session().apply(session().tr.insert_text(text_property.content, text_property.marks, text_property.annotations, pasted_json.nodes));
				}
			} else if (['text', 'property'].includes(session().selection?.type) && pasted_json?.nodes) {
				// Paste nodes at a text or property selection by finding the next valid insert caret
				const target_node_insert_caret = get_target_node_insert_caret(session().selection);

				if (target_node_insert_caret) {
					try_node_paste(pasted_json, target_node_insert_caret);
				}
			} else if (typeof plain_text === 'string') {
				// External paste: Fallback to plain text when no svedit data is found
				session().apply(session().tr.insert_text(plain_text));
			}
		}

		function render_selection(dom_driven = false, should_scroll_selection_into_view = true) {
			const selection = session().selection;

			if (!selection) {
				// No model selection -> just leave things as they are
				// NOTE: removeAllRanges() makes the document lose selection on
				// refocus of the window, hence I disable it for now.
				// let dom_selection = window.getSelection();
				// dom_selection.removeAllRanges();
				return;
			}

			// DOM-driven updates already reflect the new selection — skip
			// the rerender when DOM matches model. Model-driven updates
			// (insert/undo) can have DOM matching by coincidence (Svelte
			// reuses gap elements with shifted data-gap-offset), so for those
			// we always rerender to scroll the cursor into view.
			const is_empty_text_selection = selection.type === 'text' && session().get(selection.path).content.length === 0;

			if (dom_driven && !is_empty_text_selection) {
				const prev_selection = __get_selection_from_dom();

				if (JSON.stringify(selection) === JSON.stringify(prev_selection) && canvas_el?.contains(document.activeElement)) {
					return;
				}
			}

			if (selection?.type === 'text') {
				__render_text_selection(should_scroll_selection_into_view);
			} else if (selection?.type === 'node') {
				__render_node_selection(should_scroll_selection_into_view);
			} else if (selection?.type === 'property') {
				__render_property_selection(should_scroll_selection_into_view);
			} else {
				console.warn('unsupported selection', snapshot(selection));
			}
		}

		// Handle focus - push session's keymap onto stack
		function handle_canvas_focus() {
			// Use flushSync so highlight spans are removed from the DOM
			// immediately, before the browser processes the click's selection.
			flushSync(() => {
				set(canvas_focused, true);
			});

			key_mapper?.push_scope(session().keymap);
		}

		// Handle blur - pop document's keymap from stack.
		function handle_canvas_blur() {
			// Use flushSync so the selection highlight span (with its CSS anchor)
			// is in the DOM immediately, before any popover/dialog tries to
			// position itself.
			flushSync(() => {
				set(canvas_focused, false);
			});

			key_mapper?.pop_scope();
		}

		function focus_canvas() {
			// Use flushSync so highlight spans are removed from the DOM
			// immediately, before we focus and render_selection walks the
			// text nodes.
			flushSync(() => {
				set(canvas_focused, true);
			});

			canvas_el?.focus();
		}

		/**
		 * When a DOM selection endpoint lands in a sibling NodeGap (not inside
		 * a node), resolves the adjacent node element for the walk-up algorithm.
		 * @param {HTMLElement} el
		 * @returns {HTMLElement | null}
		 */
		function __resolve_node_from_gap(el) {
			const gap = el.closest('[data-gap-array-path]');

			if (!gap) return null;

			const array_path = deserialize_path(gap.dataset.gapArrayPath);
			const offset = parseInt(gap.dataset.gapOffset, 10);
			const node_idx = offset > 0 ? offset - 1 : 0;

			return canvas_el.querySelector(`[data-path="${serialize_path([...array_path, node_idx])}"][data-type="node"]`);
		}

		/**
		 * Extracts a NodeSelection from the current DOM selection.
		 *
		 *
		 * @returns {NodeSelection | null} A NodeSelection object if the DOM selection
		 *   represents a valid node selection, null otherwise
		 */
		function __get_node_selection_from_dom() {
			const dom_selection = window.getSelection();

			if (dom_selection.rangeCount === 0) return null;

			let focus_node = dom_selection.focusNode;
			let anchor_node = dom_selection.anchorNode;

			// If focus_node or anchor_node not an element node (e.g. a text node), we need
			// to use the parent element, so we can perform the closest() query on it.
			if (focus_node.nodeType !== Node.ELEMENT_NODE) focus_node = focus_node.parentElement;

			if (anchor_node.nodeType !== Node.ELEMENT_NODE) anchor_node = anchor_node.parentElement;

			// EDGE CASE: Collapsed selection inside an empty node placeholder.
			// Firefox can place the DOM selection on the placeholder node itself,
			// which otherwise looks like selecting node index 0 in an empty array.
			const focus_empty_placeholder = focus_node.closest('.empty-node-placeholder[data-path][data-type="node"]');

			const anchor_empty_placeholder = anchor_node.closest('.empty-node-placeholder[data-path][data-type="node"]');

			if (focus_empty_placeholder && focus_empty_placeholder === anchor_empty_placeholder) {
				const empty_placeholder_path = deserialize_path(focus_empty_placeholder.dataset.path);
				const array_path = empty_placeholder_path.slice(0, -1);
				const node_array = session().get(array_path);

				if (node_array?.nodes?.length === 0) {
					return {
						type: 'node',
						path: array_path,
						anchor_offset: 0,
						focus_offset: 0
					};
				}
			}

			// EDGE CASE: Collapsed selection inside a node gap (gap-after or gap-before).
			// Gaps are siblings of nodes with data-gap-array-path and data-gap-offset.
			const gap_el = focus_node.closest('[data-gap-array-path]');

			if (gap_el && focus_node === anchor_node) {
				const array_path = deserialize_path(gap_el.dataset.gapArrayPath);
				const gap_offset = parseInt(gap_el.dataset.gapOffset, 10);

				return {
					type: 'node',
					path: array_path,
					anchor_offset: gap_offset,
					focus_offset: gap_offset
				};
			}

			let focus_root = __resolve_node_from_gap(focus_node) ?? focus_node.closest('[data-path][data-type="node"]');

			if (!focus_root) return null;

			let anchor_root = __resolve_node_from_gap(anchor_node) ?? anchor_node.closest('[data-path][data-type="node"]');

			if (!anchor_root) return null;

			let focus_root_path = deserialize_path(focus_root.dataset.path);
			let anchor_root_path = deserialize_path(anchor_root.dataset.path);
			let focus_node_depth = focus_root_path.length;
			let anchor_node_depth = anchor_root_path.length;

			// Walk both endpoints up the DOM until they share the same parent node_array.
			// This handles selections that span across arbitrarily nested node arrays by
			// finding the lowest common ancestor node_array and projecting each endpoint
			// onto its index within that array.
			let focus_walked_up = false;

			let anchor_walked_up = false;

			while (!paths_equal(focus_root_path.slice(0, -1), anchor_root_path.slice(0, -1))) {
				if (focus_root_path.length > anchor_root_path.length) {
					// Focus is deeper — walk it up
					focus_root = focus_root.parentElement?.closest('[data-path][data-type="node"]');

					if (!focus_root) return null;

					focus_root_path = deserialize_path(focus_root.dataset.path);
					focus_walked_up = true;
				} else if (anchor_root_path.length > focus_root_path.length) {
					// Anchor is deeper — walk it up
					anchor_root = anchor_root.parentElement?.closest('[data-path][data-type="node"]');

					if (!anchor_root) return null;

					anchor_root_path = deserialize_path(anchor_root.dataset.path);
					anchor_walked_up = true;
				} else {
					// Same depth but different node arrays — walk both up
					focus_root = focus_root.parentElement?.closest('[data-path][data-type="node"]');

					if (!focus_root) return null;

					focus_root_path = deserialize_path(focus_root.dataset.path);
					focus_walked_up = true;
					anchor_root = anchor_root.parentElement?.closest('[data-path][data-type="node"]');

					if (!anchor_root) return null;

					anchor_root_path = deserialize_path(anchor_root.dataset.path);
					anchor_walked_up = true;
				}
			}

			// If both paths walked up to the root node, there's no common parent node_array
			// (e.g. selecting between nav and page body). The resulting path would be empty.
			if (anchor_root_path.length <= 1) return null;

			const parent_array_path = anchor_root_path.slice(0, -1);

			// A node selection is only valid inside a node_array property.
			const parent_property = session().inspect(parent_array_path);

			if (!parent_property || parent_property.type !== 'node_array') return null;

			let anchor_offset = Number(anchor_root_path.at(-1));
			let focus_offset = Number(focus_root_path.at(-1));

			// Check if it's a backwards selection
			const is_backwards = __is_dom_selection_backwards();

			if (is_backwards) anchor_offset += 1; else focus_offset += 1;

			// EDGE CASE: Exclude first node when anchor_node is a gap-after
			// in a non-collapsed forward selection.
			// Only apply when anchor wasn't walked up — if it was, the gap is at a
			// deeper nesting level and no longer relevant to the resolved node array.
			if (!anchor_walked_up && anchor_node.parentElement?.dataset.type === 'gap-after' && !is_backwards && anchor_offset !== focus_offset) {
				anchor_offset += 1;
			} else // EDGE CASE: Exclude first node when focus_node is a gap-after
			// in a non-collapsed backward selection.
			// Only apply when focus wasn't walked up — same reasoning as above.
			if (!focus_walked_up && focus_node.parentElement?.dataset.type === 'gap-after' && is_backwards && anchor_offset !== focus_offset && // EDGE CASE: Only do correction when drag started from a deeper or equally deep anchor node
			anchor_node_depth >= focus_node_depth) {
				focus_offset += 1;
			}

			return {
				type: 'node',
				path: parent_array_path,
				anchor_offset,
				focus_offset
			};
		}

		/**
		 * Extracts a PropertySelection from the current DOM selection.
		 *
		 *
		 * @returns {PropertySelection | null} A PropertySelection object if the DOM selection
		 *   represents a valid property selection, null otherwise
		 */
		function __get_property_selection_from_dom() {
			const dom_selection = window.getSelection();

			if (dom_selection.rangeCount === 0) return null;

			let focus_root = dom_selection.focusNode.parentElement?.closest('[data-path][data-type="property"]');

			if (!focus_root) return null;

			let anchor_root = dom_selection.anchorNode.parentElement?.closest('[data-path][data-type="property"]');

			if (!anchor_root) return null;

			if (focus_root === anchor_root) {
				return {
					type: 'property',
					path: deserialize_path(focus_root.dataset.path)
				};
			}

			return null;
		}

		function __get_selection_from_dom() {
			return __get_property_selection_from_dom() || __get_text_selection_from_dom() || __get_node_selection_from_dom();
		}

		/**
		 * Extracts a TextSelection from the current DOM selection.
		 *
		 *
		 * @returns {TextSelection | null} A TextSelection object if the DOM selection
		 *   represents a valid text selection, null otherwise
		 */
		function __get_text_selection_from_dom(range = null) {
			let dom_selection = null;
			let focus_node;
			let anchor_node;
			let focus_offset_in_node; // anchor_offset_in_node;

			if (range) {
				// When range is provided, use it directly
				focus_node = range.endContainer;

				anchor_node = range.startContainer;
				focus_offset_in_node = range.endOffset;

				// anchor_offset_in_node = range.startOffset;
			} else {
				// Otherwise get from window selection
				dom_selection = window.getSelection();

				if (dom_selection.rangeCount === 0) return null;

				focus_node = dom_selection.focusNode;
				anchor_node = dom_selection.anchorNode;
				focus_offset_in_node = dom_selection.focusOffset;

				// anchor_offset_in_node = dom_selection.anchorOffset;
				range = dom_selection.getRangeAt(0);
			}

			function get_text_root(node) {
				if (!node) return null;

				if (node instanceof Element) {
					return node.closest('[data-path][data-type="text"]');
				}

				return node.parentElement?.closest('[data-path][data-type="text"]') ?? null;
			}

			let focus_root;
			let anchor_root;

			if (focus_node === anchor_node && focus_node instanceof HTMLElement && focus_node.dataset.type === 'text') {
				// EDGE CASE 1: Either text node is empty (only a <br> is present), or caret is after a <br> at the very end of the text node
				focus_root = anchor_root = focus_node;
			} else {
				focus_root = get_text_root(focus_node);

				if (!focus_root) return null;

				anchor_root = get_text_root(anchor_node);

				if (!anchor_root) return null;
			}

			if (focus_root !== anchor_root) {
				return null;
			}

			const path = deserialize_path(focus_root.dataset.path);

			if (!path) return null;

			// EDGE CASE 1B: Caret after trailing <br> at end of text
			//
			// TextProperty renders a trailing <br> for non-empty or non-focused text.
			// When the user places their caret after this <br>, focusNode is the container
			// element (not a text node), and normal processing would return position 0.
			// We detect this and return the current DOM text length instead.
			// During compositionend, the browser has already inserted the composed
			// character into the DOM, while the Svedit model still has the old text.
			const dom_text_length = get_char_length(focus_root.textContent ?? '');

			const child_nodes = focus_root.childNodes;

			if (range.collapsed && focus_node === anchor_node && focus_node === focus_root && focus_root.dataset?.type === 'text' && !focus_root.classList.contains('empty')) {
				// Find the last non-comment child node (comments are inserted by Svelte)
				let last_element_index = child_nodes.length - 1;

				while (last_element_index >= 0 && child_nodes[last_element_index].nodeType === Node.COMMENT_NODE) {
					last_element_index--;
				}

				// Check if caret is at or after the trailing <br>
				if (last_element_index >= 0 && child_nodes[last_element_index].nodeName === 'BR' && focus_offset_in_node >= last_element_index) {
					return {
						type: 'text',
						path,
						anchor_offset: dom_text_length,
						focus_offset: dom_text_length
					};
				}
			}

			function get_text_offset(container, offset) {
				const offset_range = window.document.createRange();

				offset_range.setStart(focus_root, 0);
				offset_range.setEnd(container, offset);

				return get_char_length(offset_range.toString());
			}

			const start_offset = get_text_offset(range.startContainer, range.startOffset);
			const end_offset = get_text_offset(range.endContainer, range.endOffset);

			// Check if it's a backward selection
			// When range is provided, we can't detect backward selection from the range alone
			// since ranges are always normalized (start before end)
			const is_backward = dom_selection ? __is_dom_selection_backwards() : false;

			// Assign to anchor/focus based on direction
			const anchor_offset = is_backward ? end_offset : start_offset;

			const focus_offset = is_backward ? start_offset : end_offset;

			return { type: 'text', path, anchor_offset, focus_offset };
		}

		function __get_node_element(node_array_path, node_offset) {
			if (!canvas_el) return null;

			return canvas_el.querySelector(`[data-path="${serialize_path([...node_array_path, node_offset])}"][data-type="node"]`);
		}

		/**
		 * True when any part of the element's border box overlaps the window
		 * viewport. Used to keep node-selection re-renders from scrolling a
		 * cursor that is already on screen. Tests the window viewport, so a
		 * node clipped only by an inner scroll container still counts visible.
		 * @param {Element | null | undefined} el
		 */
		function __intersects_viewport(el) {
			if (!el) return false;

			const r = el.getBoundingClientRect();

			return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
		}

		function __render_node_selection(should_scroll_selection_into_view = true) {
			const selection = session().selection;
			const node_array_path = selection.path;
			const node_array_path_str = serialize_path(node_array_path);
			const is_collapsed = is_selection_collapsed(selection);
			const is_backward = !is_collapsed && selection.anchor_offset > selection.focus_offset;
			const node_array_el = canvas_el.querySelector(`[data-path="${node_array_path_str}"][data-type="node_array"]`);

			if (!node_array_el) return;

			const dom_selection = window.getSelection();
			const range = window.document.createRange();
			const gap_selector = (offset) => `[data-gap-array-path="${node_array_path_str}"][data-gap-offset="${offset}"]`;

			if (is_collapsed) {
				const gap_el = node_array_el.querySelector(gap_selector(selection.anchor_offset));

				if (!gap_el) return;

				// Target .svedit-selectable (has a box), not gap_el which is
				// display:contents and would cause the browser to normalize
				// the range into the parent, breaking read-back.
				const selectable = gap_el.querySelector('.svedit-selectable');

				if (!selectable) return;

				range.setStart(selectable, 1);
				range.setEnd(selectable, 1);
				dom_selection.removeAllRanges();
				dom_selection.addRange(range);
			} else {
				const anchor_gap = node_array_el.querySelector(gap_selector(selection.anchor_offset));
				const focus_gap = node_array_el.querySelector(gap_selector(selection.focus_offset));

				if (!anchor_gap || !focus_gap) return;

				const anchor_sel = anchor_gap.querySelector('.svedit-selectable');
				const focus_sel = focus_gap.querySelector('.svedit-selectable');

				if (!anchor_sel || !focus_sel) return;

				if (is_backward) {
					// setBaseAndExtent replaces the current selection, so no
					// removeAllRanges is needed — every selection-API call forces a
					// synchronous layout when the DOM is dirty, and this runs right
					// after the per-change reconcile on every apply.
					dom_selection.setBaseAndExtent(anchor_sel, 1, focus_sel, 1);
				} else {
					range.setStart(anchor_sel, 1);
					range.setEnd(focus_sel, 1);
					dom_selection.removeAllRanges();
					dom_selection.addRange(range);
				}
			}

			if (!should_scroll_selection_into_view) return;

			// Scroll the cursor into view, but only when it is genuinely
			// off-screen. This runs on every node-selection re-render — a
			// transaction (type/layout change), select-parent, window refocus
			// — so an unconditional scroll would yank the viewport on each of
			// them. cursor_offset is a gap offset and the gap has no box of
			// its own, so visibility is judged from the nodes flanking it.
			const node_array = session().get(node_array_path);

			if (!node_array?.nodes) return;

			// Collapsed: anchor === focus, so focus is the gap offset.
			// Range: cursor sits at the focus end (anchor when backward).
			const cursor_offset = is_backward ? selection.anchor_offset : selection.focus_offset;

			const array_length = node_array.nodes.length;

			// node_before is null at offset 0: cursor_offset - 1 would be -1,
			// and serialize_path rejects a negative index.
			const node_before = cursor_offset > 0
				? __get_node_element(node_array_path, cursor_offset - 1)
				: null;

			const node_after = __get_node_element(node_array_path, cursor_offset);
			let scroll_target = null;
			let scroll_array_to_start = false;
			let scroll_array_to_end = false;

			if (cursor_offset === 0) {
				scroll_array_to_start = true;
			} else if (cursor_offset >= array_length) {
				scroll_array_to_end = true;
			} else {
				// A range selection's selected node IS node_before; scrolling
				// node_after would reveal the following node and leave the
				// selection itself off-screen. For a collapsed caret node_after's
				// leading edge is the cursor, so that stays the right target.
				scroll_target = is_collapsed ? node_after : node_before;
			}

			setTimeout(
				() => {
					// If either node flanking the cursor is already (even
					// partially) on screen, the cursor is visible — keep the
					// viewport stable and scroll nothing. Do this layout read in the
					// deferred callback, after Svelte/browser layout has settled.
					if (__intersects_viewport(node_before) || __intersects_viewport(node_after)) return;

					if (scroll_array_to_start) {
						node_array_el.scrollLeft = 0;
						node_array_el.scrollTop = 0;

						return;
					}

					if (scroll_array_to_end) {
						const max_left = Math.max(0, node_array_el.scrollWidth - node_array_el.clientWidth);
						const max_top = Math.max(0, node_array_el.scrollHeight - node_array_el.clientHeight);

						node_array_el.scrollLeft = max_left;
						node_array_el.scrollTop = max_top;

						if (max_left === 0 && max_top === 0) {
							node_before?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
						}

						return;
					}

					scroll_target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
				},
				0
			);
		}

		function __render_property_selection(should_scroll_selection_into_view = true) {
			const selection = session().selection;

			// The element that holds the property
			const el = canvas_el.querySelector(`[data-path="${serialize_path(selection.path)}"][data-type="property"]`);

			const gap_selectable = el.querySelector('.svedit-selectable');
			const range = window.document.createRange();
			const dom_selection = window.getSelection();

			// Select the entire gap element contents and collapse to start
			range.selectNodeContents(gap_selectable);

			range.collapse(true); // Collapse to start position
			dom_selection.removeAllRanges();
			dom_selection.addRange(range);

			if (should_scroll_selection_into_view) {
				setTimeout(
					() => {
						el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
					},
					0
				);
			}
		}

		function __render_text_selection(should_scroll_selection_into_view = true) {
			const selection = session().selection;

			// The element that holds the annotated string
			const el = canvas_el.querySelector(`[data-path="${serialize_path(selection.path)}"][data-type="text"]`);

			const empty_text = session().get(selection.path).content.length === 0;
			const dom_selection = window.getSelection();
			let current_offset = 0;
			let anchor_node;
			let focus_node;
			let anchor_node_offset;
			let focus_node_offset;
			const is_backward = selection.anchor_offset > selection.focus_offset;
			const start_offset = Math.min(selection.anchor_offset, selection.focus_offset);
			const end_offset = Math.max(selection.anchor_offset, selection.focus_offset);

			// Helper function to process each node
			function process_node(node) {
				if (node instanceof Text) {
					const node_text = node.textContent;
					const node_char_length = get_char_length(node_text);

					if (is_backward) {
						if (!focus_node && current_offset + node_char_length >= start_offset) {
							focus_node = node;

							const char_offset = start_offset - current_offset;

							focus_node_offset = char_to_utf16_offset(node_text, char_offset);
						}
					} else {
						if (!anchor_node && current_offset + node_char_length >= start_offset) {
							anchor_node = node;

							const char_offset = start_offset - current_offset;

							anchor_node_offset = char_to_utf16_offset(node_text, char_offset);
						}
					}

					// Find end node
					if (is_backward) {
						if (!anchor_node && current_offset + node_char_length >= end_offset) {
							anchor_node = node;

							const char_offset = end_offset - current_offset;

							anchor_node_offset = char_to_utf16_offset(node_text, char_offset);

							return true; // Stop iteration
						}
					} else {
						if (!focus_node && current_offset + node_char_length >= end_offset) {
							focus_node = node;

							const char_offset = end_offset - current_offset;

							focus_node_offset = char_to_utf16_offset(node_text, char_offset);

							return true; // Stop iteration
						}
					}

					current_offset += node_char_length;
				} else if (node instanceof HTMLElement) {
					for (const child_node of node.childNodes) {
						if (process_node(child_node)) return true; // Stop iteration if end found
					}
				}

				return false; // Continue iteration
			}

			// EDGE CASE: When text is empty, we need to set a different DOM selection
			if (start_offset === end_offset && start_offset === 0 && empty_text) {
				// Markup for empty text looks like this `<div data-type="text"><br></div>`.
				// And the correct caret position is after the <br> element.
				anchor_node = el;

				anchor_node_offset = 1;
				focus_node = el;
				focus_node_offset = 1;
			} else {
				// DEFAULT CASE
				for (const child_node of el.childNodes) {
					if (process_node(child_node)) break;
				}
			}

			// Set the range if both start and end were found
			if (anchor_node && focus_node) {
				// NOTE: Only using setBaseAndExtent() will preserve selection direction.
				// It also replaces the current selection, so no removeAllRanges is
				// needed — every selection-API call forces a synchronous layout when
				// the DOM is dirty, and this runs on every apply.
				dom_selection.setBaseAndExtent(anchor_node, anchor_node_offset, focus_node, focus_node_offset);

				if (should_scroll_selection_into_view) {
					// Scroll the rendered selection into view. Capture the target now:
					// the browser selection is live and may be cleared before this
					// deferred callback runs, e.g. when app UI focuses an external input.
					const selected_element = focus_node.parentElement;

					setTimeout(
						() => {
							if (selected_element?.isConnected) {
								selected_element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
							}
						},
						0
					);
				}
			}
		}

		// Utils
		// --------------------------
		function __remove_native_composition_text(selection, inserted_text) {
			if (!selection || selection.type !== 'text' || !inserted_text) return;

			const text_el = canvas_el.querySelector(`[data-path="${serialize_path(selection.path)}"][data-type="text"]`);

			if (!text_el) return;

			const model_text = session().get(selection.path).content;

			if ((text_el.textContent ?? '') === model_text) return;

			let current_offset = 0;

			function get_dom_text_position(root, target_offset) {
				for (const node of root.childNodes) {
					if (node.nodeType === Node.TEXT_NODE) {
						const node_text = node.textContent ?? '';
						const node_length = get_char_length(node_text);

						if (current_offset + node_length >= target_offset) {
							return {
								node,
								offset: char_to_utf16_offset(node_text, target_offset - current_offset)
							};
						}

						current_offset += node_length;
					} else if (node.nodeType === Node.ELEMENT_NODE) {
						const position = get_dom_text_position(node, target_offset);

						if (position) return position;
					}
				}

				return null;
			}

			const start_offset = Math.min(selection.anchor_offset, selection.focus_offset);
			const end_offset = start_offset + get_char_length(inserted_text);

			current_offset = 0;

			const start_position = get_dom_text_position(text_el, start_offset);

			current_offset = 0;

			const end_position = get_dom_text_position(text_el, end_offset);

			if (!start_position || !end_position) return;

			const range = window.document.createRange();

			range.setStart(start_position.node, start_position.offset);
			range.setEnd(end_position.node, end_position.offset);
			range.deleteContents();
		}

		function __is_dom_selection_backwards() {
			const dom_selection = window.getSelection();

			// If there's no dom_selection, return false
			if (dom_selection.rangeCount === 0) return false;

			// Get the range of the dom_selection
			const range = dom_selection.getRangeAt(0);

			if (range.collapsed) return false;

			// Create a new range for comparison
			const comparisonRange = range.cloneRange();

			// Set the comparison range to start at the dom_selection's anchor and end at its focus
			comparisonRange.setStart(dom_selection.anchorNode, dom_selection.anchorOffset);

			comparisonRange.setEnd(dom_selection.focusNode, dom_selection.focusOffset);

			// If the comparison range is collapsed, the selection is backwards
			return comparisonRange.collapsed;
		}

		// Whenever the model selection changes, render the selection.
		// Skip when canvas is not focused to avoid stealing focus back
		// (e.g., when a dialog is open and selection highlight fragments re-render).
		// Consume the dom-driven flag at the top so it never carries stale
		// state into the next change, even when we early-return.
		user_effect(() => {
			session().selection;

			const dom_driven = selection_source_is_dom;

			selection_source_is_dom = false;

			if (!get$1(canvas_focused)) return;

			const selection_snapshot = JSON.stringify(session().selection);
			const should_scroll_selection_into_view = !dom_driven && selection_snapshot !== last_rendered_selection_snapshot;

			render_selection(dom_driven, should_scroll_selection_into_view);
			last_rendered_selection_snapshot = selection_snapshot;
		});

		var $$exports = { focus_canvas };
		var div = root_1$p();

		event('selectionchange', $document, onselectionchange);
		event('cut', $document, oncut);
		event('copy', $document, oncopy);
		event('paste', $document, onpaste);

		let classes;
		var node_1 = child(div);

		{
			var consequent = ($$anchor) => {
				var fragment = comment();
				var node_2 = first_child(fragment);

				component(node_2, () => get$1(NodeSelectionMarkers$1), ($$anchor, NodeSelectionMarkers_1) => {
					NodeSelectionMarkers_1($$anchor, {});
				});

				append($$anchor, fragment);
			};

			if_block(node_1, ($$render) => {
				if (editable()) $$render(consequent);
			});
		}

		var node_3 = sibling(node_1, 2);

		{
			var consequent_1 = ($$anchor) => {
				var fragment_1 = comment();
				var node_4 = first_child(fragment_1);

				component(node_4, () => get$1(Overlays), ($$anchor, Overlays_1) => {
					Overlays_1($$anchor, {});
				});

				append($$anchor, fragment_1);
			};

			if_block(node_3, ($$render) => {
				if (get$1(Overlays)) $$render(consequent_1);
			});
		}

		var div_1 = sibling(node_3, 2);

		attribute_effect(
			div_1,
			() => ({
				class: `svedit-canvas ${$$props.class ?? ''}`,
				onbeforeinput,
				oncompositionstart,
				oncompositionend,
				onfocus: handle_canvas_focus,
				onblur: handle_canvas_blur,
				inputmode: session().selection?.type === 'text' ? 'text' : 'none',
				contenteditable: editable() ? 'true' : 'false',
				tabindex: '-1',
				autocapitalize: autocapitalize(),
				spellcheck: spellcheck(),
				...{},
				[CLASS]: {
					'hide-selection': editable() && session().selection?.type === 'node',
					'node-caret': session().selection?.type === 'node' && session().selection.anchor_offset === session().selection.focus_offset,
					'property-selection': session().selection?.type === 'property'
				}
			}),
			void 0,
			void 0,
			void 0,
			'svelte-1fkh1fs'
		);

		var node_5 = child(div_1);

		component(node_5, () => get$1(RootComponent), ($$anchor, RootComponent_1) => {
			RootComponent_1($$anchor, {
				get path() {
					return $$props.path;
				}
			});
		});
		bind_this(div_1, ($$value) => canvas_el = $$value, () => canvas_el);
		template_effect(() => classes = set_class(div, 1, 'svedit', null, classes, { editable: editable() }));
		append($$anchor, div);

		return pop($$exports);
	}

	var rest_excludes$4 = new Set([
		'$$slots',
		'$$events',
		'$$legacy',
		'path',
		'class',
		'placeholder',
		'tag',
		'style'
	]);

	var root$C = from_html(`<span class="selection-highlight svelte-14pr6a7" style="anchor-name: --selection-highlight;"> </span>`);
	var root_1$o = from_html(`<span> </span>`);
	var root_2$j = from_html(`<br/>`);
	var root_3$e = from_html(`<!><!>`, 1);

	const $$css$m = {
		hash: 'svelte-14pr6a7',
		code: '\n	/* Editable text base layout; :where() allows easy override without specificity conflicts. */:where(.text.svelte-14pr6a7) {white-space:pre-wrap;overflow-wrap:anywhere;box-sizing:content-box;}\n\n	/* We switch from ::before to ::after when the element is focused. So the the caret is always before the placeholder. */[placeholder].empty.svelte-14pr6a7:not(.focused)::before,\n	[placeholder].empty.focused.svelte-14pr6a7::after {content:attr(placeholder);pointer-events:none;color:color-mix(in oklch, currentcolor 50%, transparent);}\n\n	/* A virtual caret: to fix the caret vertical alignment issue in Chrome and Firefox for empty focused contenteditable with placeholders */\n	/* Browser BUG: iOS Safari only considers the caret color set on the top contenteditable element, not on nested elements (e.g. the second selector doesn\'t work in iOS Safari) */.svedit.editable .svedit-canvas:has([placeholder].empty.focused),\n	.svedit.editable [placeholder].empty.focused.svelte-14pr6a7 {caret-color:transparent !important;}.svedit.editable [placeholder].empty.focused.svelte-14pr6a7::before {content:\'\';\n		/* we limit width & height to avoid layout shifts in case the text has a lower natural height */width:0px;height:1cap;display:inline-block;\n		/* we use box-shadow to draw the caret shape, matching the native caret */box-shadow:0 -0.4cap 0 0.65px var(--editing, AccentColor),\n			0 0 0 0.65px var(--editing, AccentColor),\n			0 0.4cap 0 0.65px var(--editing, AccentColor);\n		animation: var(\n			--node-caret-animation,\n			node-caret-blink var(--node-caret-blink-duration, 1.1s) ease-in-out infinite\n		);}\n\n	/* Hide flickering: in Chrome, the caret jumps from end of placeholder string to start of text property when we focus */.text.svelte-14pr6a7:not(.focused) {caret-color:transparent;}\n\n	/* Disable text-transform when editable and focused so users see original text */.svedit.editable .text.focused.svelte-14pr6a7 {text-transform:none !important;}\n\n	/* Dim the selection highlight when canvas loses native focus */.svedit-canvas:not(:focus-within) .selection-highlight.svelte-14pr6a7 {background:oklch(from var(--editing-muted) l 0 h / alpha);}\n\n	/* Make a collapsed caret visible */.svedit-canvas:not(:focus-within) .selection-highlight.svelte-14pr6a7:empty {background:none;outline:0.5px solid oklch(from var(--editing) l 0 h / alpha);}'
	};

	function TextProperty($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$m);

		const svedit = getContext('svedit');

		let placeholder = prop($$props, 'placeholder', 3, ''),
			tag = prop($$props, 'tag', 3, 'div'),
			style = prop($$props, 'style', 3, ''),
			rest = rest_props($$props, rest_excludes$4);

		let path_str = user_derived(() => serialize_path($$props.path));

		let is_focused = user_derived(() => {
			return svedit.session.selection?.type === 'text' && paths_equal($$props.path, svedit.session.selection.path);
		});

		let plain_text = user_derived(() => svedit.session.get($$props.path).content);

		// A string has zero grapheme clusters iff it has zero code units, so a
		// plain length check avoids a full Intl.Segmenter pass (this derived
		// re-runs for every text property on every document change).
		let is_empty = user_derived(() => get$1(plain_text).length === 0 && !(svedit.is_composing && get$1(is_focused)));

		let is_collapsed = user_derived(() => {
			const selection = svedit.session.selection;

			return get$1(is_focused) && selection?.type === 'text' && selection.anchor_offset === selection.focus_offset;
		});

		// Get selection highlight range if it does not touch marks.
		// Only render selection highlight when canvas is NOT focused.
		// This avoids DOM mutations (splitting text nodes for highlight spans)
		// while the user is actively selecting, which would cause selection
		// feedback loops and scroll-to-focus issues.
		let selection_highlight_range = user_derived(() => {
			if (svedit.canvas_focused) return null;
			if (get$1(is_collapsed)) return null;
			if (!get$1(is_focused)) return null;
			if (svedit.session.selected_marks.length > 0) return null;

			const sel = svedit.session.selection;

			if (!sel || sel.type !== 'text') return null;

			return get_selection_range(sel);
		});

		let fragments = user_derived(() => get_fragments(svedit.session.get($$props.path).content, svedit.session.get($$props.path).marks, get$1(selection_highlight_range)));

		/**
		 * Converts text with marks into renderable fragments for display.
		 * Annotations never fragment the text; they are data-only.
		 */
		function get_fragments(text, marks, selection_highlight_range) {
			// Fast path: no marks and no selection highlight means the whole text
			// is a single content fragment. This runs for EVERY text property on
			// EVERY document change, so skipping the two full Intl.Segmenter passes
			// (get_char_length + char_slice over the whole text) matters at scale.
			if (marks.length === 0 && !selection_highlight_range) {
				return text.length > 0 ? [text] : [];
			}

			const ranges = calculate_fragment_ranges(get_char_length(text), marks, selection_highlight_range);
			const fragments = [];

			for (const range of ranges) {
				const content = char_slice(text, range.start_offset, range.end_offset);

				if (range.type === 'mark') {
					const node = svedit.session.get(range.node_id);

					if (!node) throw new Error(`Node not found for mark ${range.node_id}`);

					fragments.push({ type: 'mark', node, content, mark_index: range.mark_index });
				} else if (range.type === 'selection_highlight') {
					fragments.push({ type: 'selection_highlight', content });
				} else {
					fragments.push(content);
				}
			}

			return fragments;
		}

		var fragment_1 = comment();
		var node_1 = first_child(fragment_1);

		element(node_1, tag, false, ($$element, $$anchor) => {
			attribute_effect(
				$$element,
				() => ({
					'data-type': 'text',
					'data-path': get$1(path_str),
					style: `anchor-name: --${get$1(path_str) ?? ''};${style() ?? ''}`,
					class: `text svedit-selectable ${$$props.class ?? ''}`,
					placeholder: placeholder(),
					...rest,
					[CLASS]: { empty: get$1(is_empty), focused: get$1(is_focused) }
				}),
				void 0,
				void 0,
				void 0,
				'svelte-14pr6a7'
			);

			var fragment_2 = root_3$e();
			var node_2 = first_child(fragment_2);

			each(node_2, 17, () => get$1(fragments), index, ($$anchor, fragment) => {
				var fragment_3 = comment();
				var node_3 = first_child(fragment_3);

				{
					var consequent = ($$anchor) => {
						var text_1 = text$1();

						template_effect(() => set_text(text_1, get$1(fragment)));
						append($$anchor, text_1);
					};

					var consequent_1 = ($$anchor) => {
						var span = root$C();
						var text_2 = only_child(span, true);

						template_effect(() => set_text(text_2, get$1(fragment).content));
						append($$anchor, span);
					};

					var consequent_3 = ($$anchor) => {
						const MarkComponent = user_derived(() => svedit.session.config.node_components[get$1(fragment).node.type]);
						var fragment_5 = comment();
						var node_4 = first_child(fragment_5);

						{
							var consequent_2 = ($$anchor) => {
								var fragment_6 = comment();
								var node_5 = first_child(fragment_6);

								{
									let $0 = user_derived(() => [
										...$$props.path,
										'marks',
										get$1(fragment).mark_index,
										'node_id'
									]);

									component(node_5, () => get$1(MarkComponent), ($$anchor, MarkComponent_1) => {
										MarkComponent_1($$anchor, {
											get path() {
												return get$1($0);
											},

											get content() {
												return get$1(fragment).content;
											}
										});
									});
								}

								append($$anchor, fragment_6);
							};

							var alternate = ($$anchor) => {
								var span_1 = root_1$o();
								var text_3 = only_child(span_1, true);

								template_effect(() => {
									set_class(span_1, 1, `mark-${get$1(fragment).node.type ?? ''}`, 'svelte-14pr6a7');
									set_text(text_3, get$1(fragment).content);
								});

								append($$anchor, span_1);
							};

							if_block(node_4, ($$render) => {
								if (get$1(MarkComponent)) $$render(consequent_2); else $$render(alternate, -1);
							});
						}

						append($$anchor, fragment_5);
					};

					if_block(node_3, ($$render) => {
						if (typeof get$1(fragment) === 'string') $$render(consequent); else if (get$1(fragment).type === 'selection_highlight') $$render(consequent_1, 1); else if (get$1(fragment).type === 'mark') $$render(consequent_3, 2);
					});
				}

				append($$anchor, fragment_3);
			});

			var node_6 = sibling(node_2);

			{
				var consequent_4 = ($$anchor) => {
					var br = root_2$j();

					append($$anchor, br);
				};

				if_block(node_6, ($$render) => {
					if (!get$1(is_focused) || !get$1(is_empty)) $$render(consequent_4);
				});
			}

			append($$anchor, fragment_2);
		});

		append($$anchor, fragment_1);
		pop();
	}

	var rest_excludes$3 = new Set([
		'$$slots',
		'$$events',
		'$$legacy',
		'path',
		'tag',
		'class',
		'children',
		'style'
	]);

	var root$B = from_html(`<div class="property-selectable svelte-i5fmbv"><div class="svedit-selectable svelte-i5fmbv"><br/></div></div> <!>`, 1);

	const $$css$l = {
		hash: 'svelte-i5fmbv',
		code: '[data-type=\'property\'].svelte-i5fmbv {position:relative;}.property-selectable.svelte-i5fmbv {position:absolute;top:0;left:0;right:0;bottom:0;z-index:1;outline:none;\n		/* Position the hidden selectable element at the bottom so the\n		   browser\'s native scroll-to-caret ensures the full property\n		   is visible, not just the top edge. */display:none;align-items:flex-end;justify-content:center;}.svedit.editable .property-selectable.svelte-i5fmbv {display:flex;}.svedit-selectable.svelte-i5fmbv {caret-color:transparent;}'
	};

	function CustomProperty($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$l);

		let tag = prop($$props, 'tag', 3, 'div'),
			rest = rest_props($$props, rest_excludes$3);

		let path_str = user_derived(() => serialize_path($$props.path));
		var fragment = comment();
		var node = first_child(fragment);

		element(node, tag, false, ($$element, $$anchor) => {
			attribute_effect(
				$$element,
				() => ({
					class: $$props.class,
					'data-type': 'property',
					'data-path': get$1(path_str),
					style: `anchor-name: --${get$1(path_str) ?? ''};${$$props.style ? ` ${$$props.style}` : ''}`,
					...rest
				}),
				void 0,
				void 0,
				void 0,
				'svelte-i5fmbv'
			);

			var fragment_1 = root$B();
			var node_1 = sibling(first_child(fragment_1), 2);

			snippet(node_1, () => $$props.children);
			append($$anchor, fragment_1);
		});

		append($$anchor, fragment);
		pop();
	}

	var rest_excludes$2 = new Set([
		'$$slots',
		'$$events',
		'$$legacy',
		'path',
		'children',
		'tag',
		'class',
		'style'
	]);

	const $$css$k = {
		hash: 'svelte-k0ibrx',
		code: '[data-type=\'node\'].svelte-k0ibrx {\n		/** any other position than static will break the anchor positioning of node gaps and node gap-marker */\n		/* For developers who need to position their node with `position: absolute` or `position: relative`, they need to wrap their node in a div */position:static !important;}'
	};

	function Node$1($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$k);

		const svedit = getContext('svedit');

		let tag = prop($$props, 'tag', 3, 'div'),
			style = prop($$props, 'style', 3, ''),
			rest = rest_props($$props, rest_excludes$2);

		let node = user_derived(() => svedit.session.get($$props.path));
		let path_str = user_derived(() => serialize_path($$props.path));
		const node_array_meta = getContext('node_array_meta');
		let child_index = user_derived(() => node_array_meta ? $$props.path.at(-1) : -1);
		let is_first = user_derived(() => node_array_meta && get$1(child_index) === 0);
		let is_last = user_derived(() => node_array_meta && get$1(child_index) === node_array_meta.length - 1);

		// Marks and annotations covering this node become classes automatically:
		// `mark-<type>`/`anno-<type>`, plus `-start`/`-end` variants on the run's
		// first/last covered node. This allows styling ranges (including
		// annotations, which never render wrapper components) with pure CSS. For
		// richer rendering, node components still receive the `mark` and
		// `annotations` props.
		let range_classes = user_derived(() => {
			if (get$1(child_index) < 0 || !node_array_meta?.annotations_for) return '';

			const classes = [];

			const add_classes = (range, prefix) => {
				const range_type = range?.node?.type;

				if (!range_type) return;

				classes.push(`${prefix}-${range_type}`);

				if (range.is_start) classes.push(`${prefix}-${range_type}-start`);
				if (range.is_end) classes.push(`${prefix}-${range_type}-end`);
			};

			add_classes(node_array_meta.mark_for?.(get$1(child_index)), 'mark');

			for (const annotation of node_array_meta.annotations_for(get$1(child_index))) {
				add_classes(annotation, 'anno');
			}

			return classes.join(' ');
		});

		var fragment = comment();
		var node_1 = first_child(fragment);

		element(node_1, tag, false, ($$element, $$anchor) => {
			attach($$element, () => svedit.visibility_registry.track_node(get$1(path_str)));

			attribute_effect(
				$$element,
				() => ({
					id: get$1(node).id,
					class: `node-${get$1(node).type ?? ''} ${$$props.class ?? ''}${get$1(range_classes) ? ` ${get$1(range_classes)}` : ''}${get$1(is_first) ? ' first' : ''}${get$1(is_last) ? ' last' : ''}`,
					'data-node-id': get$1(node).id,
					'data-path': get$1(path_str),
					'data-type': 'node',
					style: `anchor-name: --${get$1(path_str) ?? ''};${style() ?? ''}`,
					...rest
				}),
				void 0,
				void 0,
				void 0,
				'svelte-k0ibrx'
			);

			var fragment_1 = comment();
			var node_2 = first_child(fragment_1);

			snippet(node_2, () => $$props.children);
			append($$anchor, fragment_1);
		});

		append($$anchor, fragment);
		pop();
	}

	function UnknownNode($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext('svedit');
		let node = user_derived(() => svedit.session.get($$props.path));

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {

				var text = text$1();

				template_effect(() => set_text(text, `Unknown: ${get$1(node).type ?? ''}.`));
				append($$anchor, text);
			},
			$$slots: { default: true }
		});

		pop();
	}

	function cycle_z_index(e) {
		const el = e.currentTarget;

		if (el.hasAttribute('data-sent-to-back')) {
			document.querySelectorAll('.svedit-selectable[data-sent-to-back]').forEach((prev) => {
				prev.removeAttribute('data-sent-to-back');
			});
		}

		el.setAttribute('data-sent-to-back', '');
	}

	var root$A = from_html(`<div><div class="svedit-selectable"><br/></div></div>`);
	var root_1$n = from_html(`<div class="node-gap svelte-1wyy3at"></div>`);

	const $$css$j = {
		hash: 'svelte-1wyy3at',
		code: '.node-gap.svelte-1wyy3at {display:contents;\n		/* The native browser caret briefly appears inside .svedit-selectable for one frame \n		before the model-driven NodeCaret renders at the correct edge position. \n		Suppressing it here avoids a flash of the native caret. */caret-color:transparent;}\n\n	/* ------------------------------------------------------------------ */\n	/* Un-positioned: no layout box at all                                 */\n	/* ------------------------------------------------------------------ */\n\n	/*\n	 * display: none is load-bearing for large documents. A zero-size\n	 * absolutely-positioned selectable still belongs to the containing\n	 * block\'s out-of-flow list, and the browser lays out EVERY such box\n	 * on EVERY layout pass — measured ~430ms per pass at 2000 nodes\n	 * (~3500 gaps) in Chrome vs ~23ms with the boxes removed. That cost\n	 * hits every keystroke (the per-change reconcile reads a rect for\n	 * every node, and selection rendering forces layout), every window\n	 * resize frame, and every scroll-triggered layout.\n	 *\n	 * Off-screen gaps therefore contribute no layout box. DOM structure\n	 * stays stable (the .node-gap wrapper and selectable elements remain),\n	 * and DOM Ranges may still point into display:none elements, so\n	 * programmatic node selections targeting off-screen gaps keep working.\n	 * Empty-array gaps are excluded: they must stay clickable/visible even\n	 * before reconcile positions them.\n	 */.node-gap:not(.positioned):not(.empty) .svedit-selectable {display:none;}.node-gap:not(.positioned) .svedit-selectable {position:absolute;pointer-events:none;width:0;height:0;overflow:clip;}\n\n	/* ------------------------------------------------------------------ */\n	/* Positioned: full anchor layout                                      */\n	/* ------------------------------------------------------------------ */\n\n	/*\n	 * Anchor references resolved from CSS variable names passed via\n	 * inline style (--_pa = parent anchor, --_next, --_container).\n	 * Same pattern as NodeGapMarkers — keeps JS minimal and anchor() in CSS.\n	 *\n	 * --_pa references the anchor-name of the node this gap belongs to,\n	 * allowing us to position relative to that node\'s edges.\n	 *\n	 * Edge gaps extend outward and clamp to the containing block edge\n	 * (0px floor). This can overlap neighboring elements when the node\n	 * array isn\'t alone in its parent. anchor() only sees the border\n	 * box, so it can\'t detect margin, gap, or parent padding around\n	 * the container. --node-caret-boundary lets consumers set an\n	 * explicit clamp target (a parent element\'s anchor-name) so edge\n	 * gaps stop at that boundary instead. --node-caret-boundary-x and\n	 * --node-caret-boundary-y override per-axis, falling back to\n	 * --node-caret-boundary when unset.\n	 */.node-gap.positioned {\n		/* Fallback 9999999px: when --_pa is orphan (node briefly missing during\n		   edits), anchor() without a fallback invalidates the custom property\n		   and `top` falls back to 0, placing the gap at viewport top as a\n		   giant overlay. 9999999px ensures orphan anchors produce huge values\n		   that min() excludes instead.\n		   LIMIT: documents taller or wider than 9999999px will re-surface\n		   the reported giant-overlay bug — the fallback must exceed the\n		   containing block\'s dimensions to land off-screen. If you need to\n		   support larger documents, bump this value here and in the matching\n		   `* 9999999px` branch-disable trick throughout this file (and in\n		   NodeGapMarkers.svelte). Stay below ~33M px to avoid Blink\'s\n		   LayoutUnit ceiling. */--_s-t: anchor(var(--_pa) top, 9999999px);--_s-b: anchor(var(--_pa) bottom, 9999999px);--_s-l: anchor(var(--_pa) left, 9999999px);--_s-r: anchor(var(--_pa) right, 9999999px);}.node-gap.positioned.gap-before:not(.empty) {--_b-t: anchor(\n			var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) top,\n			0px\n		);--_b-l: anchor(\n			var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) left,\n			0px\n		);}.node-gap.positioned.gap-after:not(.last) {--_n-t: anchor(var(--_next) top);--_n-l: anchor(var(--_next) left);--_c-r: anchor(var(--_container) right);}.node-gap.positioned.gap-after.last,\n	.node-gap.positioned.gap-before.empty {--_c-t: anchor(var(--_container) top);--_c-b: anchor(var(--_container) bottom);--_c-l: anchor(var(--_container) left);--_c-r: anchor(var(--_container) right);--_b-b: anchor(\n			var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) bottom,\n			0px\n		);--_b-r: anchor(\n			var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) right,\n			0px\n		);--_b-bt: anchor(\n			var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) bottom,\n			9999999px\n		);--_b-rl: anchor(\n			var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) right,\n			9999999px\n		);}.node-gap.positioned .svedit-selectable {--_eg: var(--node-caret-edge-gap, 24px);--_gm: var(--node-caret-gap-min-size, 16px);--_R: var(--row, 1);--_C: calc(1 - var(--row, 1));user-select:none;pointer-events:auto;position:absolute;position-anchor:var(--_pa);position-visibility:anchors-visible;z-index:var(--node-caret-gap-z-index, 1);cursor:pointer;}.node-gap.positioned .svedit-selectable[data-sent-to-back] {z-index:0;}\n\n	/* ------------------------------------------------------------------ */\n	/* Merged column / row layout positioning                              */\n	/*                                                                    */\n	/* Uses var(--row, 1) with the * 99999 multiplier trick:              */\n	/*   --_R = var(--row, 1)          → 1 in row, 0 in column           */\n	/*   --_C = calc(1 - var(--row, 1))→ 1 in column, 0 in row           */\n	/* Inside min(), + var(--_R) * 9999999px disables a col branch in row,  */\n	/* + var(--_C) * 9999999px disables a row branch in column.             */\n	/* ------------------------------------------------------------------ */\n\n	/* Between two siblings: col centers vertically, row centers horizontally */.node-gap.positioned.gap-after:not(.last) .svedit-selectable {--_mid: calc((var(--_s-b) + var(--_n-t)) / 2 - var(--_gm) / 2);top:min(\n			calc(var(--_s-b) + var(--_R) * 9999999px),\n			calc(var(--_mid) + var(--_R) * 9999999px),\n			calc(var(--_s-t) + var(--_C) * 9999999px)\n		);bottom:min(\n			calc(var(--_n-t) + var(--_R) * 9999999px),\n			calc(var(--_mid) + var(--_R) * 9999999px),\n			calc(var(--_s-b) + var(--_C) * 9999999px)\n		);left:min(\n			calc(var(--_s-l) + var(--_R) * 9999999px),\n			calc(var(--_s-r) + var(--_C) * 9999999px),\n			calc(\n				(var(--_s-r) + var(--_n-l)) / 2 - var(--_gm) / 2 + max(0px, var(--_s-r) - var(--_n-l)) *\n					999 + var(--_C) * 9999999px\n			),\n			/* Safety clamp for wrap: pins gap inside CB when current/next\n			   wrap across rows. Disabled in nowrap/horizontal-scroll where\n			   next is side-by-side on the same row (n-l > s-r) — there\n			   the other branches position correctly and this clamp would\n			   wrongly force the gap to CB right minus eg. */\n			calc(\n					100% - var(--_eg) + max(0px, var(--_n-l) - var(--_s-r) + 0.5px) * 9999 + var(--_C) *\n						9999999px\n				)\n		);right:min(\n			calc(var(--_s-r) + var(--_R) * 9999999px),\n			calc(\n				max(\n						0px,\n						min(\n							var(--_n-l),\n							calc((var(--_s-r) + var(--_n-l)) / 2 - var(--_gm) / 2),\n							max(\n								min(calc(var(--_c-r) - var(--_eg)), calc(var(--_s-r) - var(--_eg))),\n								calc(var(--_s-r) - (var(--_n-l) - var(--_s-r)) * 999)\n							)\n						)\n					) +\n					var(--_C) * 9999999px\n			)\n		);min-height:calc(var(--_gm) * var(--_C));min-width:calc(var(--_gm) * var(--_R));\n		/* min-height: max(calc(var(--_gm) * var(--_C)), calc(anchor-size(var(--_pa) height, 100%) * var(--_R)));\n		min-width: max(calc(var(--_gm) * var(--_R)), calc(anchor-size(var(--_pa) width, 100%) * var(--_C))); */}\n\n	/* After last node: col extends down, row extends right.\n	   top also clamps to boundary_bottom - eg so that min-height\n	   (which wins over bottom in overconstrained abs-pos) cannot\n	   push the element past the boundary.\n\n	   left\'s third branch (100% - --_eg + max(0, --_s-r - 100% + 0.5px) * 9999)\n	   is the wrap-layout safety clamp: in column or row+wrap layouts\n	   where the last node sits WITHIN the CB (--_s-r < 100%), it pins\n	   the gap inside the CB so it doesn\'t extend past the right edge.\n	   The * 9999 multiplier disables this branch in nowrap horizontal-\n	   scroll (where --_s-r > 100% — the trailing node has overflowed\n	   the CB and the gap is expected to follow it).\n\n	   right\'s `min(--_c-r - --_eg, --_s-r - --_eg)` is what fills the\n	   gap into the whitespace between the last node and the container\n	   in non-overflow layouts. In non-overflow, --_c-r < --_s-r in the\n	   `right` axis (container right is further left than node right\n	   from the CB right edge), so min picks --_c-r - --_eg and the gap\n	   ends at container.right + --_eg (the MUST-RULE overshoot). In\n	   overflow, --_s-r < --_c-r and min picks --_s-r - --_eg — the gap\n	   follows the node out past the container. */.node-gap.positioned.gap-after.last .svedit-selectable {top:min(\n			calc(min(var(--_s-b), calc(var(--_b-bt) - var(--_eg))) + var(--_R) * 9999999px),\n			calc(var(--_s-t) + var(--_C) * 9999999px)\n		);bottom:min(\n			calc(max(var(--_b-b), var(--_s-b) - var(--_eg)) + var(--_R) * 9999999px),\n			calc(var(--_s-b) + var(--_C) * 9999999px)\n		);left:min(\n			calc(var(--_s-l) + var(--_R) * 9999999px),\n			calc(min(var(--_s-r), calc(var(--_b-rl) - var(--_eg))) + var(--_C) * 9999999px),\n			calc(100% - var(--_eg) + max(0px, var(--_s-r) - 100% + 0.5px) * 9999 + var(--_C) * 9999999px)\n		);right:min(\n			calc(var(--_s-r) + var(--_R) * 9999999px),\n			calc(\n				max(var(--_b-r), min(calc(var(--_c-r) - var(--_eg)), calc(var(--_s-r) - var(--_eg)))) +\n					var(--_C) * 9999999px\n			)\n		);min-height:calc(var(--_eg) * var(--_C));min-width:calc(var(--_eg) * var(--_R));}\n\n	/* Before first node: col extends up, row extends left */.node-gap.positioned.gap-before:not(.empty) .svedit-selectable {top:min(\n			calc(max(var(--_b-t), var(--_s-t) - var(--_eg)) + var(--_R) * 9999999px),\n			calc(var(--_s-t) + var(--_C) * 9999999px)\n		);bottom:min(\n			calc(var(--_s-t) + var(--_R) * 9999999px),\n			calc(var(--_s-b) + var(--_C) * 9999999px)\n		);left:min(\n			calc(var(--_s-l) + var(--_R) * 9999999px),\n			calc(max(var(--_b-l), var(--_s-l) - var(--_eg)) + var(--_C) * 9999999px)\n		);right:min(\n			calc(var(--_s-r) + var(--_R) * 9999999px),\n			calc(var(--_s-l) + var(--_C) * 9999999px)\n		);min-height:calc(var(--_eg) * var(--_C));min-width:calc(var(--_eg) * var(--_R));}\n\n	/* Empty array: the gap fills its placeholder, which is this\n	   selectable\'s containing block (NodeArrayProperty sets it\n	   position: relative). inset:0 fills it with no anchor() — so no\n	   .positioned gating and no anchor cost. The width:auto, height:auto\n	   and pointer-events:auto override the :not(.positioned) 0×0\n	   collapse; position-visibility:always overrides the .positioned\n	   rule\'s anchors-visible, so a transient positioned toggle can\'t\n	   hide the gap. */.node-gap.gap-before.empty .svedit-selectable {position:absolute;inset:0;width:auto;height:auto;pointer-events:auto;position-visibility:always;}\n\n	/* Debugging styles - DO NOT CHANGE OR REMOVE */\n	/* :global(.node-gap.positioned .svedit-selectable) {\n		outline: 2px solid rgba(238, 0, 255, 0.5);\n		background-color: rgba(238, 0, 255, 0.5);\n		outline-offset: -0.5px;\n	} */'
	};

	function NodeGap($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$j);

		/**
		 * ┌─────────────────────────────────────────────────────────────────┐
		 * │ MUST RULES — do not violate when modifying this file            │
		 * ├─────────────────────────────────────────────────────────────────┤
		 * │ 1. Edge gaps (gap-before at offset 0 / gap-after.last) MUST      │
		 * │    render OUTSIDE the node-array container — they extend into   │
		 * │    the whitespace above/below (column) or left/right (row) of   │
		 * │    the first/last node. They only clamp when the consumer       │
		 * │    explicitly opts in via --node-caret-boundary(-x/-y).         │
		 * │ 2. Gaps MUST NEVER overlap nodes. They render strictly in the   │
		 * │    whitespace between nodes (mid gaps) or outside the node      │
		 * │    array bounds (edge gaps). Never on top of a node.            │
		 * └─────────────────────────────────────────────────────────────────┘
		 *
		 * Invisible keyboard caret selectable and gap hit area.
		 *
		 * Rendered as a sibling of Node elements inside NodeArrayProperty,
		 * interleaved between nodes in DOM order. This ensures:
		 * - Correct DOM order for native drag-to-select across nodes
		 * - No containing-block issues from transform/filter/will-change on nodes
		 *
		 * Always present in the DOM when editable (stable structure for
		 * selection anchoring, scrollTo, etc.). Anchor positioning is
		 * activated lazily via the `.positioned` class, derived reactively
		 * from the visibility registry's array_indices / edge_map. Svelte's
		 * reactive collections track reads at per-key granularity, so a
		 * registry write only
		 * re-evaluates the adjacent gaps. Applying the class declaratively
		 * (instead of imperative classList toggles) means it survives DOM
		 * recreation without a document change (e.g. dev-mode HMR).
		 *
		 * `position-visibility: anchors-visible` does NOT skip anchor
		 * resolution — the browser resolves all anchor() then hides the
		 * result. The `.positioned` class toggle is required to prevent
		 * O(N) anchor resolution on every layout pass.
		 *
		 * Row/column detection uses var(--row, 1) with the * 99999 multiplier
		 * trick — no @container style() queries, works in all browsers.
		 *
		 * If you override this component via `system_components.node_gap`, make
		 * sure your custom component also handles read-only mode by rendering a
		 * plain `.node-gap` placeholder without editable internals.
		 */
		const svedit = getContext('svedit');

		let empty = prop($$props, 'empty', 3, false);
		let is_editable = user_derived(() => svedit.editable);
		let is_first = user_derived(() => $$props.offset === 0);
		let is_last = user_derived(() => $$props.offset === $$props.count);
		let type = user_derived(() => get$1(is_first) ? 'gap-before' : 'gap-after');
		let path_str = user_derived(() => serialize_path($$props.array_path));

		// Two-derived split is load-bearing: get_array_indices lazily
		// creates the set, and Svelte doesn't track deps on state created
		// inside the reading derived — so acquire here, read in `positioned`.
		let near_indices = user_derived(() => svedit.visibility_registry.get_array_indices(get$1(path_str)));

		let positioned = user_derived(() => get$1(is_editable) && should_position_gap(get$1(near_indices), svedit.visibility_registry.edge_map.get(get$1(path_str)), $$props.offset, get$1(is_last), empty()));

		let gap_style = user_derived(() => {
			if (!get$1(is_editable)) return '';

			const prev_idx = $$props.offset - 1;

			const pa = get$1(is_first)
				? `--${serialize_path([...$$props.array_path, 0])}`
				: `--${serialize_path([...$$props.array_path, prev_idx])}`;

			const next = `--${serialize_path([...$$props.array_path, $$props.offset])}`;
			const container = `--${serialize_path($$props.array_path)}`;

			return `--_pa:${pa};--_next:${next};--_container:${container}`;
		});

		let anchor_name = user_derived(() => {
			if (!get$1(is_editable)) return '';
			if (get$1(is_first)) return `--g-${serialize_path([...$$props.array_path, 0])}-gap-before`;

			return `--g-${serialize_path([...$$props.array_path, $$props.offset - 1])}-gap-after`;
		});

		var fragment = comment();
		var node = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var div = root$A();
				let classes;
				var div_1 = only_child(div);

				template_effect(() => {
					classes = set_class(div, 1, 'node-gap svelte-1wyy3at', null, classes, {
						'gap-before': get$1(is_first),
						'gap-after': !get$1(is_first),
						empty: empty(),
						last: get$1(is_last),
						positioned: get$1(positioned)
					});

					set_attribute(div, 'data-type', get$1(type));
					set_attribute(div, 'data-gap-array-path', get$1(path_str));
					set_attribute(div, 'data-gap-offset', $$props.offset);
					set_style(div, get$1(gap_style));
					set_style(div_1, `anchor-name:${get$1(anchor_name) ?? ''}`);
				});

				delegated('pointerdown', div_1, cycle_z_index);
				append($$anchor, div);
			};

			var alternate = ($$anchor) => {
				var div_2 = root_1$n();

				append($$anchor, div_2);
			};

			if_block(node, ($$render) => {
				if (get$1(is_editable)) $$render(consequent); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['pointerdown']);

	enable_legacy_mode_flag();

	var root$z = from_html(`<div class="caret svelte-mzpbhk" role="none"></div>`);

	const $$css$i = {
		hash: 'svelte-mzpbhk',
		code: '.caret.svelte-mzpbhk {--_R: var(--row, 1);--_C: calc(1 - var(--row, 1));position:absolute;inset:0;pointer-events:none;z-index:var(--node-caret-z-index, 20);\n		animation: var(\n			--node-caret-animation,\n			node-caret-blink var(--node-caret-blink-duration, 1.1s) ease-in-out infinite\n		);}.caret.svelte-mzpbhk::before {--_ci: var(--node-caret-inset, var(--node-caret-marker-inset, 2px));--_ct: var(--node-caret-thickness, 2px);--_cp: var(--node-caret-row-inline-position, 50%);content:\'\';position:absolute;background:var(--node-caret-bg, var(--editing));\n		/* Increase the visibility of the caret by contrasting it with a box shadow that\'s the inverted brightness of the current text color. */\n		/* Component developers must set their background color and text color on the node itself, not a child element, for this to work. */box-shadow:var(--node-caret-shadow, 0 0 0 0.5px oklch(from currentColor calc(1 - l) c h));border:var(--node-caret-border, none);border-radius:var(--node-caret-radius, 1px);\n		/*\n		 * Column: horizontal line at 50% — top=50%, bottom=50%-thickness.\n		 * Row: vertical line at --_cp — left=cp, right=100%-cp-thickness.\n		 * No explicit height/width — inset pairs control dimensions.\n		 */top:min(\n			calc(50% + var(--_R) * 99999px),\n			calc(var(--_ci) + var(--_C) * 99999px)\n		);bottom:min(\n			calc(50% - var(--_ct) + var(--_R) * 99999px),\n			calc(var(--_ci) + var(--_C) * 99999px)\n		);left:min(\n			calc(var(--_ci) + var(--_R) * 99999px),\n			calc(var(--_cp) + var(--_C) * 99999px)\n		);right:min(\n			calc(var(--_ci) + var(--_R) * 99999px),\n			calc(100% - var(--_cp) - var(--_ct) + var(--_C) * 99999px)\n		);transform:translateY(calc(var(--_C) * -0.5px))\n			translateX(calc(var(--_R) * -0.5px));}'
	};

	function NodeCaret($$anchor) {
		append_styles$1($$anchor, $$css$i);

		var /**
		 * Visual insertion caret rendered inside the active insertion marker.
		 *
		 * This component is presentation-only. It reads styling tokens for
		 * color/shape/animation and switches orientation via var(--row, 1)
		 * with the * 99999 multiplier trick — works in all browsers.
		 */
		div = root$z();

		append($$anchor, div);
	}

	var root$y = from_html(`<!> <!>`, 1);
	var root_1$m = from_html(`<div contenteditable="false"><!></div>`);

	const $$css$h = {
		hash: 'svelte-fcy96a',
		code: '\n	/*\n	 * Public customization tokens (set on an ancestor or this component):\n	 * --editing-stroke\n	 * --node-caret-gap-color\n	 * --node-caret-symbol-size\n	 * --node-caret-symbol-stroke\n	 * --node-caret-symbol-gap\n	 * --node-caret-symbol-bg\n	 * --node-caret-symbol-mask\n	 * --node-caret-marker-inset\n	 * --node-caret-edge-gap\n	 * --node-caret-gap-min-size\n	 * --node-caret-marker-padding\n	 * --node-caret-marker-z-index\n	 * --node-caret-line-border\n	 * --node-caret-empty-border\n	 * --node-caret-empty-border-radius\n	 * --node-caret-bg\n	 * --node-caret-shadow\n	 * --node-caret-border\n	 * --node-caret-thickness\n	 * --node-caret-inset\n	 * --node-caret-radius\n	 * --node-caret-z-index\n	 * --node-caret-blink-duration\n	 * --node-caret-animation\n	 * --node-caret-row-inline-position\n	 * --node-caret-boundary          (anchor-name of a parent element; edge\n	 *                                  gaps clamp to its edges instead of 0px.\n	 *                                  Prevents overlap when the node array has\n	 *                                  neighbors. See NodeGap.svelte for details.)\n	 * --node-caret-boundary-x        (per-axis override; clamps left/right only)\n	 * --node-caret-boundary-y        (per-axis override; clamps top/bottom only)\n	 *\n	 * Row/column detection uses var(--row, 1) with the * 9999999 multiplier\n	 * trick throughout. Shorthand:\n	 *   --_R: var(--row, 1)              (1 when row, 0 when column)\n	 *   --_C: calc(1 - var(--row, 1))    (1 when column, 0 when row)\n	 *\n	 * Inside min(): + var(--_X) * 9999999px makes a branch huge → min ignores it.\n	 * Inside max(): + var(--_X) * -9999999px makes a branch tiny → max ignores it.\n	 * Nested min/max inherit the outermost convention: if the root is min(),\n	 * all branches (even inside inner max()) use + 9999999px to disable.\n	 */\n\n	/* Suppress caret blink during active click on a node gap. */.svedit-canvas:active .gap-marker.svelte-fcy96a {--node-caret-animation: none;}\n\n	/*\n	 * Base marker positioning.\n	 *\n	 * Each subclass (gap-empty, gap-mid, gap-edge) provides its own\n	 * top/left/bottom/right anchored to NODE elements directly — never\n	 * to the NodeGap .svedit-selectable. This avoids chained anchor\n	 * positioning (marker → selectable → node) which fails in some\n	 * layouts.\n	 *\n	 * Anchor CSS custom properties (set via inline style on each element):\n	 *   --_ct  node gap (.svedit-selectable anchor-name, unused by markers)\n	 *   --_a   adjacent node (edge gaps) or placeholder (empty arrays)\n	 *   --_p   previous node (mid gaps)\n	 *   --_n   next node (mid gaps, row same-line vs wrap detection)\n	 *   --_f   reference item 0 (row gap narrowing)\n	 *   --_s   reference item 1 (row gap narrowing)\n	 *   --_c   node-array container (edge row.last cap)\n	 */.gap-marker.svelte-fcy96a {--_eg: var(--node-caret-edge-gap, 24px);--_gm: var(--node-caret-gap-min-size, 16px);--_R: var(--row, 1);--_C: calc(1 - var(--row, 1));position:absolute;position-visibility:anchors-visible;pointer-events:none;z-index:var(--node-caret-marker-z-index, 2);padding:var(--node-caret-marker-padding, 2px);margin:0 !important; /* prevent unwanted margin from parent elements */}\n\n	/*\n	 * position-anchor ties the marker\'s containing-block/scroll behavior to\n	 * a specific anchor element, so the marker tracks its anchor\'s scroll\n	 * container the same way NodeGap\'s .svedit-selectable does. Without it,\n	 * markers inside a nested scroll container stay fixed in viewport space\n	 * while the anchored nodes scroll away.\n	 */.gap-marker.gap-empty.svelte-fcy96a,\n	.gap-marker.gap-edge.svelte-fcy96a {position-anchor:var(--_a);}.gap-marker.gap-mid.svelte-fcy96a {position-anchor:var(--_p);}\n\n	/* --------------------------------------------------------------------- */\n	/* Empty array                                                           */\n	/* --------------------------------------------------------------------- */.gap-marker.gap-empty.svelte-fcy96a {--node-caret-row-inline-position: calc(var(--_R) * 0px + var(--_C) * 50%);top:anchor(var(--_a) top);left:anchor(var(--_a) left);bottom:anchor(var(--_a) bottom);right:max(\n			calc(anchor(var(--_a) right) + var(--_R) * -9999999px),\n			calc(anchor(var(--_a) right) + var(--_C) * -9999999px),\n			calc(anchor(var(--_a) left) - var(--_eg) + var(--_C) * -9999999px)\n		);}\n\n	/* --------------------------------------------------------------------- */\n	/* Mid gap (between two nodes) — anchors directly to --_p and --_n.     */\n	/* Column: spans from prev bottom to next top, with a centering branch  */\n	/* that guarantees at least --_gm height when the gap is too small.     */\n	/* Row: spans prev node. Row left/right use complex narrowing logic;    */\n	/* row branches all get + var(--_C) * 9999999px so they\'re ignored in     */\n	/* column layout.                                                        */\n	/* --------------------------------------------------------------------- */.gap-marker.gap-mid.svelte-fcy96a {top:min(\n			calc(anchor(var(--_p) bottom) + var(--_R) * 9999999px),\n			calc(\n				(anchor(var(--_p) bottom) + anchor(var(--_n) top)) / 2\n				- var(--_gm) / 2\n				+ var(--_R) * 9999999px\n			),\n			calc(anchor(var(--_p) top) + var(--_C) * 9999999px)\n		);bottom:min(\n			calc(anchor(var(--_n) top) + var(--_R) * 9999999px),\n			calc(\n				(anchor(var(--_p) bottom) + anchor(var(--_n) top)) / 2\n				- var(--_gm) / 2\n				+ var(--_R) * 9999999px\n			),\n			calc(anchor(var(--_p) bottom) + var(--_C) * 9999999px)\n		);left:min(\n			calc(anchor(var(--_p) left) + var(--_R) * 9999999px),\n			calc(anchor(var(--_p) right) + var(--_C) * 9999999px),\n			calc(\n				(anchor(var(--_p) right) + anchor(var(--_n) left)) / 2\n				- var(--_gm) / 2\n				+ max(0px, anchor(var(--_p) right) - anchor(var(--_n) left)) * 9999\n				+ var(--_C) * 9999999px\n			),\n			/* Wrap narrowing: centers marker in a gap-width region at prev_right.\n			   The + 0.5px disables this branch for zero-gap grids (items touching)\n			   where gap/2 - max(gap,--_gm)/2 would incorrectly shift left by 8px. */\n			calc(\n				anchor(var(--_p) right)\n				+ (max(0px, anchor(var(--_s) left) - anchor(var(--_f) right))) / 2\n				- max(\n					max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)),\n					var(--_gm)\n				) / 2\n				+ max(0px, anchor(var(--_n) left) - anchor(var(--_p) right)) * 9999\n				+ max(0px, anchor(var(--_f) right) - anchor(var(--_s) left) + 0.5px) * 9999\n				+ var(--_C) * 9999999px\n			),\n			/* Safety clamp for wrap: pins marker inside CB when prev/next wrap\n			   across rows (so the marker ends at the right edge of row 1).\n			   Disabled in nowrap/horizontal-scroll where p and n are\n			   side-by-side on the same row — there the other branches\n			   position correctly and this clamp would wrongly force the\n			   marker to the CB right. */\n			calc(\n				100% - var(--_gm)\n				+ max(0px, anchor(var(--_n) left) - anchor(var(--_p) right) + 0.5px) * 9999\n				+ var(--_C) * 9999999px\n			),\n			calc(\n				100% - max(\n					max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)),\n					var(--_gm)\n				)\n				+ max(0px,\n					(max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)))\n					- (anchor(var(--_c) right) - anchor(var(--_p) right))\n					- 0.5px\n				) * 9999\n				+ max(0px, anchor(var(--_n) left) - anchor(var(--_p) right)) * 9999\n				+ var(--_C) * 9999999px\n			)\n		);right:max(\n			/* CB-right floor, disabled in nowrap/horizontal-scroll where n\n			   extends past CB right (p_right - n_left > 0 in right context,\n			   equivalent to n_left_body > p_right_body in layout). In that\n			   case the marker must extend past CB right to reach the gap,\n			   so right must be allowed to go negative. */\n			calc(\n				0px + var(--_C) * -9999999px\n				- max(0px, anchor(var(--_p) right) - anchor(var(--_n) left) + 0.5px) * 9999\n			),\n			min(\n				calc(anchor(var(--_p) right) + var(--_R) * 9999999px),\n				calc(\n					anchor(var(--_n) left) + var(--_C) * 9999999px\n				),\n				calc(\n					(anchor(var(--_p) right) + anchor(var(--_n) left)) / 2\n					- var(--_gm) / 2\n					+ var(--_C) * 9999999px\n				),\n				max(\n					/* Symmetric right-side narrowing. The + 0.5px mirrors the left\n					   fix: disables for zero-gap grids to prevent 8px inward shift. */\n					calc(\n						anchor(var(--_p) right)\n						- (\n							max(0px, anchor(var(--_f) right) - anchor(var(--_s) left))\n							+ max(\n								max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)),\n								var(--_gm)\n							)\n						) / 2\n						- max(0px, anchor(var(--_s) left) - anchor(var(--_f) right) + 0.5px) * 9999\n						+ var(--_C) * 9999999px\n					),\n					calc(\n						anchor(var(--_p) right) - var(--_gm)\n						- max(0px,\n							(anchor(var(--_p) right) - anchor(var(--_c) right))\n							- (max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)))\n							+ 0.5px\n						) * 9999\n						+ var(--_C) * 9999999px\n					),\n					calc(\n						anchor(var(--_p) right) - var(--_gm)\n						- max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)) * 9999\n						+ var(--_C) * 9999999px\n					),\n					calc(\n						anchor(var(--_p) right)\n						- (anchor(var(--_n) left) - anchor(var(--_p) right)) * 9999\n						+ var(--_C) * 9999999px\n					),\n					min(\n						calc(anchor(var(--_c) right) + var(--_C) * 9999999px),\n						calc(anchor(var(--_p) right) - var(--_eg) + var(--_C) * 9999999px)\n					)\n				)\n			)\n		);}\n\n	/* --------------------------------------------------------------------- */\n	/* Edge gaps                                                             */\n	/* --------------------------------------------------------------------- */.gap-marker.gap-edge.svelte-fcy96a {min-height:var(--_gm);min-width:var(--_gm);}\n\n	/* Edge first: column = above first node, row = left of first node */.gap-edge.first.svelte-fcy96a {--_b-t: anchor(var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) top, 0px);--_b-l: anchor(var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) left, 0px);top:min(\n			calc(anchor(var(--_a) top) + var(--_C) * 9999999px),\n			calc(max(var(--_b-t), calc(anchor(var(--_a) top) - var(--_gm))) + var(--_R) * 9999999px)\n		);bottom:min(\n			calc(anchor(var(--_a) bottom) + var(--_C) * 9999999px),\n			calc(anchor(var(--_a) top) + var(--_R) * 9999999px)\n		);left:min(\n			calc(anchor(var(--_a) left) + var(--_R) * 9999999px),\n			calc(max(var(--_b-l), calc(anchor(var(--_a) left) - var(--_gm))) + var(--_C) * 9999999px)\n		);right:min(\n			calc(anchor(var(--_a) right) + var(--_R) * 9999999px),\n			calc(anchor(var(--_a) left) + var(--_C) * 9999999px)\n		);}\n\n	/* Edge last: column = below last node, row = right of last node.\n	   top/left also clamp to boundary - gm so that min-height/min-width\n	   (which win over bottom/right in overconstrained abs-pos) cannot\n	   push the element past the boundary. */.gap-edge.last.svelte-fcy96a {--_b-b: anchor(var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) bottom, 0px);--_b-r: anchor(var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) right, 0px);--_b-bt: anchor(var(--node-caret-boundary-y, var(--node-caret-boundary, --_no-boundary)) bottom, 9999999px);--_b-rl: anchor(var(--node-caret-boundary-x, var(--node-caret-boundary, --_no-boundary)) right, 9999999px);top:min(\n			calc(anchor(var(--_a) top) + var(--_C) * 9999999px),\n			calc(\n				min(\n					anchor(var(--_a) bottom),\n					calc(var(--_b-bt) - var(--_gm))\n				) + var(--_R) * 9999999px\n			)\n		);bottom:min(\n			calc(anchor(var(--_a) bottom) + var(--_C) * 9999999px),\n			calc(max(var(--_b-b), calc(anchor(var(--_a) bottom) - var(--_gm))) + var(--_R) * 9999999px)\n		);left:min(\n			calc(anchor(var(--_a) left) + var(--_R) * 9999999px),\n			calc(\n				min(\n					anchor(var(--_a) right),\n					calc(var(--_b-rl) - var(--_gm))\n				) + var(--_C) * 9999999px\n			),\n			calc(100% - var(--_gm) + var(--_C) * 9999999px)\n		);right:max(\n			calc(var(--_b-r) + var(--_C) * -9999999px),\n			calc(anchor(var(--_a) right) + var(--_R) * -9999999px),\n			calc(anchor(var(--_a) right) - var(--_gm) + var(--_C) * -9999999px),\n			/* Column / wrap-layout fill: when the last item sits within\n			   the container (non-overflow), max picks anchor(--_c right)\n			   and the marker stretches to the containers trailing edge.\n			   In row-overflow this branch is dominated by anchor(--_a right)\n			   which is smaller, so the marker follows the trailing node\n			   past the container. */\n			calc(anchor(var(--_c) right) + var(--_C) * -9999999px)\n		);}\n\n	/* --------------------------------------------------------------------- */\n	/* Trailing gap in row with 2+ items: complex narrowing using --_f/--_s  */\n	/* Overrides .gap-edge.last — must re-include col branch for both left   */\n	/* (min: + 9999999px to disable) and right (max: * -9999999px to disable).   */\n	/* --------------------------------------------------------------------- */\n\n	/* Purpose of this + 0.5px: disable for zero-gap grids (see .gap-mid comment). */.gap-marker.gap-edge.last.pair.svelte-fcy96a {left:min(\n			calc(anchor(var(--_a) left) + var(--_R) * 9999999px),\n			calc(anchor(var(--_a) right) + var(--_C) * 9999999px),\n			calc(var(--_b-rl) - var(--_gm) + var(--_C) * 9999999px),\n			calc(\n				anchor(var(--_a) right)\n				+ (max(0px, anchor(var(--_s) left) - anchor(var(--_f) right))) / 2\n				- max(\n					max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)),\n					var(--_gm)\n				) / 2\n				+ max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)) * 9999\n				+ max(0px, anchor(var(--_a) right) - anchor(var(--_c) right) + 0.5px) * 9999\n				+ var(--_C) * 9999999px\n			),\n			/* Safety clamp for wrap: pins marker inside CB when items 0 and 1\n			   wrap across rows. Disabled in nowrap/horizontal-scroll where\n			   items 0 and 1 are side-by-side on the same row — there the\n			   anchor-based branches position correctly and this clamp would\n			   wrongly force the marker to the CB right. */\n			calc(\n				100% - var(--_gm)\n				+ max(0px, anchor(var(--_s) left) - anchor(var(--_f) right) + 0.5px) * 9999\n				+ var(--_C) * 9999999px\n			),\n			calc(\n				100% - max(\n					max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)),\n					var(--_gm)\n				)\n				+ max(0px,\n					(max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)))\n					- (anchor(var(--_c) right) - anchor(var(--_a) right))\n					- 0.5px\n				) * 9999\n				+ var(--_C) * 9999999px\n			)\n		);right:max(\n			calc(anchor(var(--_a) right) + var(--_R) * -9999999px),\n			calc(var(--_b-r) + var(--_C) * -9999999px),\n			calc(\n				anchor(var(--_a) right)\n				- (\n					max(0px, anchor(var(--_f) right) - anchor(var(--_s) left))\n					+ max(\n						max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)),\n						var(--_gm)\n					)\n				) / 2\n				- max(0px, anchor(var(--_s) left) - anchor(var(--_f) right)) * 9999\n				- max(0px, anchor(var(--_c) right) - anchor(var(--_a) right) + 0.5px) * 9999\n				+ var(--_C) * -9999999px\n			),\n			calc(\n				anchor(var(--_a) right) - var(--_gm)\n				- max(0px,\n					(anchor(var(--_a) right) - anchor(var(--_c) right))\n					- (max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)))\n					+ 0.5px\n				) * 9999\n				+ var(--_C) * -9999999px\n			),\n			calc(\n				anchor(var(--_a) right) - var(--_gm)\n				- max(0px, anchor(var(--_f) right) - anchor(var(--_s) left)) * 9999\n				+ var(--_C) * -9999999px\n			),\n			min(\n				calc(anchor(var(--_c) right) + var(--_C) * -9999999px),\n				calc(anchor(var(--_a) right) - var(--_eg) + var(--_C) * -9999999px)\n			)\n		);}\n\n	/* --------------------------------------------------------------------- */\n	/* Marker visuals (line + symbol). Hidden when active (caret shows).     */\n	/* --------------------------------------------------------------------- */.gap-marker.svelte-fcy96a:not(.active) {&::before {content:\'\';position:absolute;--gap-center: calc( var(--node-caret-symbol-size, 6px) / 2 + var(--node-caret-symbol-gap, 4px) );}\n\n		/* Dashed line: horizontal (column) or vertical (row).\n		   Column: top=50% bottom=50% → zero height, border-top is the line.\n		   Row: left=50% right=50% → zero width, border-left is the line.\n		   No explicit height/width — inset pairs control dimensions. */&:not(.gap-empty)::before {--_mi: var(--node-caret-marker-inset, 2px);top:min(\n				calc(50% + var(--_R) * 9999999px),\n				calc(var(--_mi) + var(--_C) * 9999999px)\n			);bottom:min(\n				calc(50% + var(--_R) * 9999999px),\n				calc(var(--_mi) + var(--_C) * 9999999px)\n			);left:min(\n				calc(var(--_mi) + var(--_R) * 9999999px),\n				calc(50% + var(--_C) * 9999999px)\n			);right:min(\n				calc(var(--_mi) + var(--_R) * 9999999px),\n				calc(50% + var(--_C) * 9999999px)\n			);border-top:calc(var(--_C) * 1px) dashed var(--node-caret-gap-color, var(--editing-stroke));border-left:calc(var(--_R) * 1px) dashed var(--node-caret-gap-color, var(--editing-stroke));transform:translateY(calc(var(--_C) * -0.5px))\n				translateX(calc(var(--_R) * -0.5px));mask-image:radial-gradient(\n				circle at center,\n				transparent calc(var(--gap-center) - 0.5px),\n				black var(--gap-center)\n			);}\n\n		/* Empty array marker (dashed outline for discoverability). */&.gap-empty::before {inset:0px;border:var(--node-caret-empty-border, 1px dashed var(--node-caret-gap-color, var(--editing-stroke)));border-radius:var(--node-caret-empty-border-radius, 3px);}\n\n		/* Centered insertion symbol (default mask renders a plus). */&::after {content:\'\';position:absolute;width:var(--node-caret-symbol-size, 6px);height:var(--node-caret-symbol-size, 6px);top:50%;left:50%;transform:translate(-50%, -50%);background:var(--node-caret-symbol-bg, var(--node-caret-gap-color, var(--editing-stroke)));mask:var(--node-caret-symbol-mask,\n				linear-gradient(black, black) center / 100% var(--node-caret-symbol-stroke, 1px) no-repeat,\n				linear-gradient(black, black) center / var(--node-caret-symbol-stroke, 1px) 100% no-repeat\n			);}}\n\n	/* Debugging styles - DO NOT CHANGE OR REMOVE */\n	/* :global([data-type="node_array"]) {\n		outline: 0.1px solid green;\n	}\n	.gap-marker {\n		outline: 1px solid blue;\n		outline-offset: 0.5px;\n	} */'
	};

	function NodeGapMarkers($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$h);

		/**
		 * ┌─────────────────────────────────────────────────────────────────┐
		 * │ MUST RULES — do not violate when modifying this file            │
		 * ├─────────────────────────────────────────────────────────────────┤
		 * │ 1. Edge markers (gap-edge.first / gap-edge.last) MUST render    │
		 * │    OUTSIDE the node-array container — they extend into the     │
		 * │    whitespace above/below (column) or left/right (row) of the  │
		 * │    first/last node. They only clamp inward when the consumer   │
		 * │    explicitly opts in via --node-caret-boundary(-x/-y).        │
		 * │ 2. Markers MUST NEVER overlap nodes. They render strictly in   │
		 * │    the whitespace between nodes (mid markers) or outside the   │
		 * │    node array bounds (edge markers). Never on top of a node.  │
		 * └─────────────────────────────────────────────────────────────────┘
		 *
		 * Renders insertion gap markers for a single node_array.
		 *
		 * Lives inside NodeArrayProperty so it inherits the --row CSS variable.
		 * Uses var(--row, 1) with the * 9999999 multiplier trick to switch between
		 * column and row positioning/visuals in pure CSS — no container queries.
		 *
		 * Reads visibility state directly from the registry. SvelteSet's per-key
		 * tracking on `.has()` and iteration means this component only
		 * re-evaluates when THIS array's visible-index set changes.
		 *
		 * The active marker (the one carrying the caret) additionally renders the
		 * consumer's `system_components.node_gap_tools` component when configured
		 * — an extension point for gap-scoped tools (e.g. an insert button).
		 * Rendering inside the marker means the tool inherits --row for
		 * orientation-aware styling and shows/hides together with the caret.
		 * The marker has pointer-events: none — interactive tools must set
		 * pointer-events: auto themselves.
		 */
		const svedit = getContext('svedit');

		let NodeGapTools = user_derived(() => svedit.session.config.system_components?.node_gap_tools);
		let path_str = user_derived(() => serialize_path($$props.path));
		let visible = user_derived(() => svedit.visibility_registry.get_array_indices(get$1(path_str)));

		let caret_gap_key = user_derived(() => {
			const s = svedit.session.selection;

			if (s?.type !== 'node' || s.anchor_offset !== s.focus_offset) return null;

			return `${serialize_path(s.path)}-gap-${s.anchor_offset}`;
		});

		let my_gaps = user_derived(() => {
			const registry = svedit.visibility_registry;
			const edge_state = registry.edge_map.get(get$1(path_str));
			const anchor_prefix = `--${get$1(path_str)}`;
			const g_prefix = `--g-${get$1(path_str)}`;
			const container_var = `;--_c:${anchor_prefix}`;
			const has_pair = $$props.count >= 2;

			const pair_vars = has_pair
				? `;--_f:${anchor_prefix}${PATH_SEPARATOR}0;--_s:${anchor_prefix}${PATH_SEPARATOR}1`
				: '';

			const result = [];

			if ($$props.count === 0) {
				if (get$1(visible).has(0)) {
					result.push({
						key: `${get$1(path_str)}-gap-0`,
						offset: 0,
						type: 'gap-empty',
						vars: `--_ct:${g_prefix}${PATH_SEPARATOR}0-gap-before;--_a:${anchor_prefix}${PATH_SEPARATOR}0${container_var}`,
						is_first: true,
						is_last: true,
						has_pair: false
					});
				}

				return result;
			}

			// Iterate visible indices (O(K)) instead of 0..count (O(N)) — at
			// 1000 nodes with ~30 visible, this drops 1001 SvelteSet/SvelteMap
			// reads per re-derivation to ~30. Filter stale indices >= count
			// that may briefly remain after a node delete (until MO fires).
			const sorted = [];

			for (const i of get$1(visible)) {
				if (i >= 0 && i < $$props.count) sorted.push(i);
			}

			sorted.sort((a, b) => a - b);

			if (sorted.length === 0) return result;

			const offsets = [];

			function add_offset(offset) {
				if (!offsets.includes(offset)) offsets.push(offset);
			}

			// Emissions accumulate in ascending offset order, so iterating
			// `offsets` later doesn't need a sort.
			// Edge gap-before: emit if node 0 is in the near set AND the
			// edge_map says the first node has reached the array's leading
			// edge. edge_map is the scroll-aware BCR check that replaces
			// the stale IO clip_map for edge nodes.
			if (sorted[0] === 0 && edge_state?.first === true) {
				add_offset(0);
			}

			// Mid gaps: between consecutive visible nodes. The gap at offset N
			// sits between node N-1 and node N — emit when both are visible.
			for (let i = 0; i < sorted.length - 1; i++) {
				if (sorted[i + 1] === sorted[i] + 1) add_offset(sorted[i + 1]);
			}

			// Edge gap-after.last: same gate as gap-before but on the trailing edge.
			if (sorted[sorted.length - 1] === $$props.count - 1 && edge_state?.last === true) {
				add_offset($$props.count);
			}

			for (const offset of offsets) {
				const is_first = offset === 0;
				const is_last = offset === $$props.count;

				const g_anchor = is_first
					? `${g_prefix}${PATH_SEPARATOR}0-gap-before`
					: `${g_prefix}${PATH_SEPARATOR}${offset - 1}-gap-after`;

				let type, vars;

				if (is_first || is_last) {
					type = 'gap-edge';

					const adjacent = is_first
						? `${anchor_prefix}${PATH_SEPARATOR}0`
						: `${anchor_prefix}${PATH_SEPARATOR}${$$props.count - 1}`;

					vars = `--_ct:${g_anchor};--_a:${adjacent}${container_var}${pair_vars}`;
				} else {
					type = 'gap-mid';

					const p_anchor = `${anchor_prefix}${PATH_SEPARATOR}${offset - 1}`;
					const n_anchor = `${anchor_prefix}${PATH_SEPARATOR}${offset}`;

					vars = `--_ct:${g_anchor};--_p:${p_anchor};--_n:${n_anchor}${container_var}${pair_vars}`;
				}

				result.push({
					key: `${get$1(path_str)}-gap-${offset}`,
					offset,
					type,
					vars,
					is_first,
					is_last,
					has_pair
				});
			}

			return result;
		});

		var fragment = comment();
		var node = first_child(fragment);

		each(node, 17, () => get$1(my_gaps), (gap) => gap.key, ($$anchor, gap) => {
			var div = root_1$m();
			let classes;
			var node_1 = child(div);

			{
				var consequent_1 = ($$anchor) => {
					var fragment_1 = root$y();
					var node_2 = first_child(fragment_1);

					NodeCaret(node_2);

					var node_3 = sibling(node_2, 2);

					{
						var consequent = ($$anchor) => {
							var fragment_2 = comment();
							var node_4 = first_child(fragment_2);

							component(node_4, () => get$1(NodeGapTools), ($$anchor, NodeGapTools_1) => {
								NodeGapTools_1($$anchor, {
									get path() {
										return $$props.path;
									},

									get offset() {
										return get$1(gap).offset;
									},

									get is_first() {
										return get$1(gap).is_first;
									},

									get is_last() {
										return get$1(gap).is_last;
									}
								});
							});

							append($$anchor, fragment_2);
						};

						if_block(node_3, ($$render) => {
							if (get$1(NodeGapTools)) $$render(consequent);
						});
					}

					append($$anchor, fragment_1);
				};

				if_block(node_1, ($$render) => {
					if (get$1(gap).key === get$1(caret_gap_key)) $$render(consequent_1);
				});
			}

			template_effect(() => {
				classes = set_class(div, 1, `gap-marker ${get$1(gap).type ?? ''}`, 'svelte-fcy96a', classes, {
					active: get$1(gap).key === get$1(caret_gap_key),
					first: get$1(gap).is_first,
					last: get$1(gap).is_last,
					pair: get$1(gap).has_pair
				});

				set_style(div, `${get$1(gap).vars};anchor-name:--gm-${get$1(gap).key}`);
				set_attribute(div, 'data-gap-array-path', get$1(path_str));
				set_attribute(div, 'data-gap-offset', get$1(gap).offset);
			});

			append($$anchor, div);
		});

		append($$anchor, fragment);
		pop();
	}

	var rest_excludes$1 = new Set([
		'$$slots',
		'$$events',
		'$$legacy',
		'path',
		'tag',
		'class',
		'style'
	]);

	var root$x = from_html(`<!> <!>`, 1);
	var root_1$l = from_html(`<div class="empty-node-placeholder svelte-1lsqwip" data-type="node"><!></div>`);
	var root_2$i = from_html(`<!> <!> <!> <!>`, 1);

	const $$css$g = {
		hash: 'svelte-1lsqwip',
		code: '\n	/* position: relative makes this the containing block for the gap\'s\n   .svedit-selectable, which fills it via inset:0. You may override to\n   position: absolute (e.g. so an empty array doesn\'t occupy flow space)\n   — still a containing block; then also set position: relative on the\n   parent node-array container so this placeholder\'s inset:0 resolves\n   against it. */:where(.empty-node-placeholder.svelte-1lsqwip) {position:relative;inset:0;min-height:40px;min-width:24px;cursor:pointer;}'
	};

	function NodeArrayProperty($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$g);

		const svedit = getContext('svedit');
		let NodeGap$1 = user_derived(() => svedit.session.config.system_components?.node_gap ?? NodeGap);
		let NodeGapMarkers$1 = user_derived(() => svedit.session.config.system_components?.node_gap_markers ?? NodeGapMarkers);

		let tag = prop($$props, 'tag', 3, 'div'),
			style = prop($$props, 'style', 3, ''),
			rest = rest_props($$props, rest_excludes$1);

		// Pre-joined once per path change; reused by data-path and by every
		// NodeGap's should_position_gap call to avoid N+1 joins per render.
		let path_str = user_derived(() => serialize_path($$props.path));

		let raw_value = user_derived(() => svedit.session.get($$props.path));
		let node_ids = user_derived(() => get$1(raw_value).nodes);
		let marks = user_derived(() => get$1(raw_value).marks);
		let annotations = user_derived(() => get$1(raw_value).annotations);
		let fragments = user_derived(() => get_fragments(get$1(node_ids), get$1(marks)));

		function get_fragments(node_ids, marks) {
			const ranges = calculate_fragment_ranges(node_ids.length, marks);
			const fragments = [];

			for (const range of ranges) {
				const nodes_slice = node_ids.slice(range.start_offset, range.end_offset);

				if (range.type === 'mark') {
					const node = svedit.session.get(range.node_id);

					fragments.push({
						type: 'mark',
						node,
						nodes: nodes_slice,
						start_index: range.start_offset,
						mark_index: range.mark_index
					});
				} else if (range.type === 'content') {
					fragments.push({
						type: 'nodes',
						nodes: nodes_slice,
						start_index: range.start_offset
					});
				}
			}

			return fragments;
		}

		function get_node_key(node_id, index) {
			let occurrence = 0;

			for (let current_index = 0; current_index < index; current_index++) {
				if (get$1(node_ids)[current_index] === node_id) occurrence += 1;
			}

			return `${node_id}:${occurrence}`;
		}

		function get_range_context(range, index, node_index) {
			const node = svedit.session.get(range.node_id);
			const is_start = node_index === range.start_offset;
			const is_end = node_index === range.end_offset - 1;

			return {
				...range,
				index,
				node,
				is_start,
				is_middle: !is_start && !is_end,
				is_end
			};
		}

		function get_covering_ranges(ranges, node_index) {
			return ranges.map((range, index) => ({ range, index })).filter(({ range }) => range.start_offset <= node_index && node_index < range.end_offset).map(({ range, index }) => get_range_context(range, index, node_index));
		}

		function get_annotation_contexts(node_index) {
			return get_covering_ranges(get$1(annotations), node_index);
		}

		function get_mark(node_index) {
			// The single mark wrapping this node, or null. Mark exclusivity
			// guarantees at most one. Annotations never wrap and are exposed via
			// `annotations` instead.
			return get_covering_ranges(get$1(marks), node_index)[0] ?? null;
		}

		// Mirrors the TextProperty pattern: a `focused` class follows
		// the model selection. Used by the CSS rule below to hide the empty-array
		// NodeGap while the caret is in the placeholder, so its <br> isn't a
		// second arrow-key stop (issue #260).
		let is_focused = user_derived(() => svedit.session.selection?.type === 'node' && serialize_path(svedit.session.selection.path) === get$1(path_str));

		setContext('node_array_meta', {
			get length() {
				return get$1(node_ids).length;
			},

			// Lets Node self-serve the marks and annotations covering a child, so
			// node wrappers can carry range classes without every node component
			// having to thread the `mark`/`annotations` props through.
			mark_for(node_index) {
				return get_mark(node_index);
			},

			annotations_for(node_index) {
				return get_annotation_contexts(node_index);
			}
		});

		var fragment_1 = comment();
		var node_1 = first_child(fragment_1);

		element(node_1, tag, false, ($$element, $$anchor) => {
			attach($$element, () => svedit.visibility_registry.track_array(get$1(path_str)));

			attribute_effect(
				$$element,
				() => ({
					class: $$props.class,
					'data-type': 'node_array',
					'data-path': get$1(path_str),
					style: `anchor-name: --${get$1(path_str) ?? ''};${style() ? ` ${style()}` : ''}`,
					...rest,
					[CLASS]: { focused: get$1(is_focused) }
				}),
				void 0,
				void 0,
				void 0,
				'svelte-1lsqwip'
			);

			const render_nodes = ($$anchor, nodes_slice = noop, start_index = noop) => {
				var fragment_2 = comment();
				var node_2 = first_child(fragment_2);

				each(node_2, 19, nodes_slice, (id, slice_index) => get_node_key(id, start_index() + slice_index), ($$anchor, id, slice_index, $$array) => {
					const index = user_derived(() => start_index() + get$1(slice_index));
					const node = user_derived(() => svedit.session.get(get$1(id)));
					const mark = user_derived(() => get_mark(get$1(index)));
					const annotations = user_derived(() => get_annotation_contexts(get$1(index)));
					const Component = user_derived(() => svedit.session.config.node_components[get$1(node).type]);
					var fragment_3 = root$x();
					var node_3 = first_child(fragment_3);

					component(node_3, () => get$1(NodeGap$1), ($$anchor, NodeGap_1) => {
						NodeGap_1($$anchor, {
							get array_path() {
								return $$props.path;
							},

							get offset() {
								return get$1(index);
							},

							get count() {
								return get$1(node_ids).length;
							}
						});
					});

					var node_4 = sibling(node_3, 2);

					{
						var consequent = ($$anchor) => {
							var fragment_4 = comment();
							var node_5 = first_child(fragment_4);

							{
								let $0 = user_derived(() => [...$$props.path, get$1(index)]);

								component(node_5, () => get$1(Component), ($$anchor, Component_1) => {
									Component_1($$anchor, {
										get path() {
											return get$1($0);
										},

										get mark() {
											return get$1(mark);
										},

										get annotations() {
											return get$1(annotations);
										}
									});
								});
							}

							append($$anchor, fragment_4);
						};

						var alternate = ($$anchor) => {
							{
								let $0 = user_derived(() => [...$$props.path, get$1(index)]);

								UnknownNode($$anchor, {
									get path() {
										return get$1($0);
									}
								});
							}
						};

						if_block(node_4, ($$render) => {
							if (get$1(Component)) $$render(consequent); else $$render(alternate, -1);
						});
					}

					append($$anchor, fragment_3);
				});

				append($$anchor, fragment_2);
			};

			var fragment_6 = root_2$i();
			var node_6 = first_child(fragment_6);

			{
				var consequent_1 = ($$anchor) => {
					var div = root_1$l();
					var node_7 = child(div);

					component(node_7, () => get$1(NodeGap$1), ($$anchor, NodeGap_2) => {
						NodeGap_2($$anchor, {
							get array_path() {
								return $$props.path;
							},
							offset: 0,
							count: 0,
							empty: true
						});
					});
					attach(div, () => svedit.visibility_registry.track_node(serialize_path([...$$props.path, 0])));

					template_effect(
						($0, $1) => {
							set_attribute(div, 'data-path', $0);
							set_style(div, `anchor-name: --${$1 ?? ''};`);
						},
						[
							() => serialize_path([...$$props.path, 0]),
							() => serialize_path([...$$props.path, 0])
						]
					);

					append($$anchor, div);
				};

				if_block(node_6, ($$render) => {
					if (get$1(node_ids).length === 0 && svedit.editable) $$render(consequent_1);
				});
			}

			var node_8 = sibling(node_6, 2);

			each(node_8, 17, () => get$1(fragments), index, ($$anchor, fragment) => {
				var fragment_7 = comment();
				var node_9 = first_child(fragment_7);

				{
					var consequent_2 = ($$anchor) => {
						render_nodes($$anchor, () => get$1(fragment).nodes, () => get$1(fragment).start_index);
					};

					var consequent_4 = ($$anchor) => {
						const MarkComponent = user_derived(() => svedit.session.config.node_components[get$1(fragment).node.type]);
						var fragment_9 = comment();
						var node_10 = first_child(fragment_9);

						{
							var consequent_3 = ($$anchor) => {
								var fragment_10 = comment();
								var node_11 = first_child(fragment_10);

								{
									let $0 = user_derived(() => [
										...$$props.path,
										'marks',
										get$1(fragment).mark_index,
										'node_id'
									]);

									component(node_11, () => get$1(MarkComponent), ($$anchor, MarkComponent_1) => {
										MarkComponent_1($$anchor, {
											get path() {
												return get$1($0);
											},

											children: ($$anchor, $$slotProps) => {
												render_nodes($$anchor, () => get$1(fragment).nodes, () => get$1(fragment).start_index);
											},
											$$slots: { default: true }
										});
									});
								}

								append($$anchor, fragment_10);
							};

							var alternate_1 = ($$anchor) => {
								render_nodes($$anchor, () => get$1(fragment).nodes, () => get$1(fragment).start_index);
							};

							if_block(node_10, ($$render) => {
								if (get$1(MarkComponent)) $$render(consequent_3); else $$render(alternate_1, -1);
							});
						}

						append($$anchor, fragment_9);
					};

					if_block(node_9, ($$render) => {
						if (get$1(fragment).type === 'nodes') $$render(consequent_2); else if (get$1(fragment).type === 'mark') $$render(consequent_4, 1);
					});
				}

				append($$anchor, fragment_7);
			});

			var node_12 = sibling(node_8, 2);

			{
				var consequent_5 = ($$anchor) => {
					var fragment_13 = comment();
					var node_13 = first_child(fragment_13);

					component(node_13, () => get$1(NodeGap$1), ($$anchor, NodeGap_3) => {
						NodeGap_3($$anchor, {
							get array_path() {
								return $$props.path;
							},

							get offset() {
								return get$1(node_ids).length;
							},

							get count() {
								return get$1(node_ids).length;
							}
						});
					});

					append($$anchor, fragment_13);
				};

				if_block(node_12, ($$render) => {
					if (get$1(node_ids).length > 0) $$render(consequent_5);
				});
			}

			var node_14 = sibling(node_12, 2);

			{
				var consequent_6 = ($$anchor) => {
					var fragment_14 = comment();
					var node_15 = first_child(fragment_14);

					component(node_15, () => get$1(NodeGapMarkers$1), ($$anchor, NodeGapMarkers_1) => {
						NodeGapMarkers_1($$anchor, {
							get path() {
								return $$props.path;
							},

							get count() {
								return get$1(node_ids).length;
							}
						});
					});

					append($$anchor, fragment_14);
				};

				if_block(node_14, ($$render) => {
					if (svedit.editable && get$1(NodeGapMarkers$1)) $$render(consequent_6);
				});
			}

			append($$anchor, fragment_6);
		});

		append($$anchor, fragment_1);
		pop();
	}

	function define_document_schema(schema) {
	    return schema;
	}
	function is_primitive_type(type) {
	    return [
	        'string',
	        'number',
	        'boolean',
	        'integer',
	        'datetime',
	        'text',
	        'string_array',
	        'number_array',
	        'boolean_array',
	        'integer_array'
	    ].includes(type);
	}
	function get_default_node_type(property_definition) {
	    if (!property_definition || !property_definition.node_types) {
	        return null;
	    }
	    return (property_definition.default_node_type ||
	        (property_definition.node_types.length === 1 ? property_definition.node_types[0] : null));
	}
	function get_property_default(property_definition) {
	    if ('default' in property_definition)
	        return structuredClone(property_definition.default);
	    if (property_definition.type === 'string')
	        return '';
	    if (property_definition.type === 'integer')
	        return 0;
	    if (property_definition.type === 'number')
	        return 0;
	    if (property_definition.type === 'boolean')
	        return false;
	    if (property_definition.type === 'text')
	        return { content: '', marks: [], annotations: [] };
	    if (property_definition.type === 'node_array')
	        return { nodes: [], marks: [], annotations: [] };
	    if (property_definition.type === 'string_array' ||
	        property_definition.type === 'number_array' ||
	        property_definition.type === 'boolean_array' ||
	        property_definition.type === 'integer_array') {
	        return [];
	    }
	    return undefined;
	}
	function fill_node_defaults(node, schema) {
	    const node_schema = schema[node.type];
	    if (!node_schema)
	        return { ...node };
	    const node_with_defaults = { ...node };
	    for (const [property_name, property_definition] of Object.entries(node_schema.properties)) {
	        if (node_with_defaults[property_name] === undefined) {
	            const property_default = get_property_default(property_definition);
	            if (property_default !== undefined)
	                node_with_defaults[property_name] = property_default;
	        }
	    }
	    return node_with_defaults;
	}
	function fill_document_defaults(doc, schema) {
	    const nodes = {};
	    for (const [node_id, node] of Object.entries(doc.nodes)) {
	        nodes[node_id] = fill_node_defaults(node, schema);
	    }
	    return {
	        ...doc,
	        nodes
	    };
	}
	function validate_document_schema(document_schema) {
	    for (const [node_type, node_schema] of Object.entries(document_schema)) {
	        for (const [prop_name, prop_def] of Object.entries(node_schema.properties)) {
	            assert_path_string_segment(prop_name, `Property name "${prop_name}"`);
	            if (prop_def.type === 'string' && prop_def.values !== undefined) {
	                if (!Array.isArray(prop_def.values) ||
	                    prop_def.values.some((value) => typeof value !== 'string')) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" values must be an array of strings.`);
	                }
	                if (prop_def.values.length === 0) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" values must not be empty.`);
	                }
	                if (new Set(prop_def.values).size !== prop_def.values.length) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" values must be unique.`);
	                }
	                if (prop_def.default !== undefined && !prop_def.values.includes(prop_def.default)) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" default must be one of its allowed values.`);
	                }
	            }
	            if (prop_def.type === 'integer') {
	                if (prop_def.default !== undefined && !Number.isInteger(prop_def.default)) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" default must be an integer.`);
	                }
	                if (prop_def.min !== undefined && !Number.isInteger(prop_def.min)) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" min must be an integer.`);
	                }
	                if (prop_def.max !== undefined && !Number.isInteger(prop_def.max)) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" max must be an integer.`);
	                }
	                if (prop_def.min !== undefined &&
	                    prop_def.max !== undefined &&
	                    prop_def.min > prop_def.max) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" min must not be greater than max.`);
	                }
	                if (prop_def.default !== undefined &&
	                    ((prop_def.min !== undefined && prop_def.default < prop_def.min) ||
	                        (prop_def.max !== undefined && prop_def.default > prop_def.max))) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" default must be within its min/max range.`);
	                }
	            }
	            if (prop_def.type === 'node' || prop_def.type === 'node_array') {
	                const missing_types = prop_def.node_types.filter((ref_type) => !(ref_type in document_schema));
	                if (missing_types.length > 0) {
	                    throw new Error(`Node type "${node_type}" property "${prop_name}" references unknown node types: ${missing_types.join(', ')}. Available node types: ${Object.keys(document_schema).join(', ')}`);
	                }
	            }
	            if (prop_def.type === 'text' || prop_def.type === 'node_array') {
	                for (const [key, expected_kind] of [
	                    ['mark_types', 'mark'],
	                    ['annotation_types', 'annotation']
	                ]) {
	                    const invalid_types = (prop_def[key] ?? []).filter((ref_type) => document_schema[ref_type]?.kind !== expected_kind);
	                    if (invalid_types.length > 0) {
	                        throw new Error(`Node type "${node_type}" property "${prop_name}" ${key} must reference node types of kind '${expected_kind}', got: ${invalid_types.join(', ')}.`);
	                    }
	                }
	            }
	        }
	    }
	}
	function validate_config_components(schema, config) {
	    for (const [node_type, node_schema] of Object.entries(schema)) {
	        if (node_schema.kind === 'annotation' && config?.node_components?.[node_type]) {
	            throw new Error(`Annotation type "${node_type}" must not have a registered component. Annotations are data-only; use kind 'mark' for in-place rendered ranges.`);
	        }
	    }
	}
	function validate_primitive_value(type, value) {
	    switch (type) {
	        case 'string':
	            return typeof value === 'string';
	        case 'number':
	            return typeof value === 'number' && !isNaN(value);
	        case 'boolean':
	            return typeof value === 'boolean';
	        case 'integer':
	            return Number.isInteger(value);
	        case 'datetime':
	            return typeof value === 'string' && !isNaN(Date.parse(value));
	        case 'text':
	            return (typeof value === 'object' &&
	                value !== null &&
	                typeof value.content === 'string' &&
	                Array.isArray(value.marks) &&
	                Array.isArray(value.annotations));
	        case 'string_array':
	            return Array.isArray(value) && value.every((v) => typeof v === 'string');
	        case 'number_array':
	            return Array.isArray(value) && value.every((v) => typeof v === 'number' && !isNaN(v));
	        case 'boolean_array':
	            return Array.isArray(value) && value.every((v) => typeof v === 'boolean');
	        case 'integer_array':
	            return Array.isArray(value) && value.every((v) => Number.isInteger(v));
	        default:
	            return false;
	    }
	}
	function validate_range_array(node_id, prop_name, label, ranges, container_length, allowed_types, all_nodes, require_references) {
	    for (const [index, range] of ranges.entries()) {
	        if (typeof range !== 'object' ||
	            range === null ||
	            !Number.isInteger(range.start_offset) ||
	            !Number.isInteger(range.end_offset) ||
	            !is_id_valid(range.node_id)) {
	            throw new Error(`Node ${node_id} property ${prop_name} has an invalid ${label} at index ${index}. Ranges must have integer start_offset/end_offset and a valid node_id.`);
	        }
	        if (range.start_offset < 0 || range.end_offset > container_length) {
	            throw new Error(`Node ${node_id} property ${prop_name} ${label} ${range.node_id} is out of bounds: ${range.start_offset}-${range.end_offset}, container length is ${container_length}.`);
	        }
	        if (range.start_offset >= range.end_offset) {
	            throw new Error(`Node ${node_id} property ${prop_name} ${label} ${range.node_id} must not be empty or reversed: ${range.start_offset}-${range.end_offset}.`);
	        }
	        const referenced_node = all_nodes[range.node_id];
	        if (!referenced_node) {
	            if (require_references) {
	                throw new Error(`Node ${node_id} property ${prop_name} ${label} references missing node ${range.node_id}.`);
	            }
	            continue;
	        }
	        if (allowed_types?.length && !allowed_types.includes(referenced_node.type)) {
	            throw new Error(`Node ${node_id} property ${prop_name} ${label} references node ${range.node_id} of type ${referenced_node.type}, but only types [${allowed_types.join(', ')}] are allowed.`);
	        }
	    }
	}
	function validate_marks_and_annotations(node_id, prop_name, value, prop_def, container_length, all_nodes, require_references) {
	    validate_range_array(node_id, prop_name, 'mark', value.marks, container_length, prop_def.mark_types, all_nodes, require_references);
	    if (!are_ranges_exclusive(value.marks, container_length)) {
	        throw new Error(`Node ${node_id} property ${prop_name} has overlapping marks. Marks must be mutually exclusive.`);
	    }
	    validate_range_array(node_id, prop_name, 'annotation', value.annotations, container_length, prop_def.annotation_types, all_nodes, require_references);
	}
	function validate_text_property(node_id, prop_name, value, prop_def, all_nodes, require_references) {
	    const char_length = get_char_length(value.content);
	    validate_marks_and_annotations(node_id, prop_name, value, prop_def, char_length, all_nodes, require_references);
	}
	function is_id_valid(id) {
	    return typeof id === 'string' && id.length > 0 && is_path_string_segment_valid(id);
	}
	function validate_node(node, schema, all_nodes = {}, options = {}) {
	    const require_references = options.require_references ?? true;
	    if (!is_id_valid(node.id)) {
	        throw new Error(`Node ${node.id} has an invalid id.`);
	    }
	    if (!node.type || !schema[node.type]) {
	        throw new Error(`Node ${node.id} has an invalid type: ${node.type}`);
	    }
	    const node_schema = schema[node.type];
	    for (const [prop_name, prop_def] of Object.entries(node_schema.properties)) {
	        const value = node[prop_name];
	        if (is_primitive_type(prop_def.type)) {
	            if (!validate_primitive_value(prop_def.type, value)) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must be of type ${prop_def.type}.`);
	            }
	            if (prop_def.type === 'string' && prop_def.values && !prop_def.values.includes(value)) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must be one of [${prop_def.values.join(', ')}].`);
	            }
	            if (prop_def.type === 'integer' &&
	                ((prop_def.min !== undefined && value < prop_def.min) ||
	                    (prop_def.max !== undefined && value > prop_def.max))) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must be between ${prop_def.min ?? '-Infinity'} and ${prop_def.max ?? 'Infinity'}.`);
	            }
	        }
	        if (prop_def.type === 'text') {
	            validate_text_property(node.id, prop_name, value, prop_def, all_nodes, require_references);
	        }
	        if (prop_def.type === 'node') {
	            if (!is_id_valid(value)) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must be a valid node id.`);
	            }
	            const referenced_node = all_nodes[value];
	            if (!referenced_node) {
	                if (require_references) {
	                    throw new Error(`Node ${node.id} property ${prop_name} references missing node ${value}.`);
	                }
	                continue;
	            }
	            if (!prop_def.node_types.includes(referenced_node.type)) {
	                throw new Error(`Node ${node.id} property ${prop_name} references node ${value} of type ${referenced_node.type}, but only types [${prop_def.node_types.join(', ')}] are allowed.`);
	            }
	        }
	        else if (prop_def.type === 'node_array') {
	            if (!value ||
	                typeof value !== 'object' ||
	                !Array.isArray(value.nodes) ||
	                !Array.isArray(value.marks) ||
	                !Array.isArray(value.annotations)) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must be an object with nodes, marks and annotations.`);
	            }
	            const node_array_nodes = value.nodes;
	            if (!node_array_nodes.every((id) => typeof id === 'string' && is_id_valid(id))) {
	                throw new Error(`Node ${node.id} has an invalid property: ${prop_name} must contain valid node ids.`);
	            }
	            for (const ref_id of node_array_nodes) {
	                const referenced_node = all_nodes[ref_id];
	                if (!referenced_node) {
	                    if (require_references) {
	                        throw new Error(`Node ${node.id} property ${prop_name} references missing node ${ref_id}.`);
	                    }
	                    continue;
	                }
	                if (!prop_def.node_types.includes(referenced_node.type)) {
	                    throw new Error(`Node ${node.id} property ${prop_name} references node ${ref_id} of type ${referenced_node.type}, but only types [${prop_def.node_types.join(', ')}] are allowed.`);
	                }
	            }
	            validate_marks_and_annotations(node.id, prop_name, value, prop_def, node_array_nodes.length, all_nodes, require_references);
	        }
	    }
	}
	function validate_document(doc, schema) {
	    if (!is_id_valid(doc.document_id)) {
	        throw new Error(`Document ${doc.document_id} has an invalid id.`);
	    }
	    for (const [node_id, node] of Object.entries(doc.nodes)) {
	        if (!is_id_valid(node_id)) {
	            throw new Error(`Document node map contains an invalid id: ${node_id}.`);
	        }
	        if (node.id !== node_id) {
	            throw new Error(`Document node map key ${node_id} does not match node id ${node.id}.`);
	        }
	        validate_node(node, schema, doc.nodes);
	    }
	}
	function get(schema, doc, path) {
	    if (typeof path === 'string') {
	        path = [path];
	    }
	    if (!(Array.isArray(path) && path.length >= 1)) {
	        throw new Error(`Invalid path provided ${JSON.stringify(path)}`);
	    }
	    let val = doc.nodes[path[0]];
	    let val_type = 'node';
	    for (let i = 1; i < path.length; i++) {
	        const path_segment = path[i];
	        const path_segment_str = String(path_segment);
	        if (val_type === 'node') {
	            if (property_type(schema, val.type, path_segment_str) === 'node_array') {
	                val = val[path_segment];
	                val_type = 'node_array';
	            }
	            else if (property_type(schema, val.type, path_segment_str) === 'text') {
	                val = val[path_segment];
	                val_type = 'text';
	            }
	            else if (property_type(schema, val.type, path_segment_str) === 'node') {
	                val = doc.nodes[val[path_segment]];
	                val_type = 'node';
	            }
	            else if (['string_array', 'integer_array'].includes(property_type(schema, val.type, path_segment_str))) {
	                val = val[path_segment];
	                val_type = 'value_array';
	            }
	            else {
	                val = val[path_segment];
	                val_type = 'value';
	            }
	        }
	        else if (val_type === 'node_array') {
	            if (path_segment === 'nodes') {
	                val = val.nodes;
	                val_type = 'node_id_array';
	            }
	            else if (path_segment === 'marks') {
	                val = val.marks;
	                val_type = 'range_array';
	            }
	            else if (path_segment === 'annotations') {
	                val = val.annotations;
	                val_type = 'range_array';
	            }
	            else if (typeof path_segment === 'number' || /^\d+$/.test(String(path_segment))) {
	                val = doc.nodes[val.nodes[path_segment]];
	                val_type = 'node';
	            }
	            else {
	                throw new Error(`Invalid path segment "${path_segment}" for node_array. Use "nodes", "marks" or "annotations".`);
	            }
	        }
	        else if (val_type === 'node_id_array') {
	            val = doc.nodes[val[path_segment]];
	            val_type = 'node';
	        }
	        else if (val_type === 'value_array') {
	            val = val[path_segment];
	            val_type = 'value';
	        }
	        else if (val_type === 'text') {
	            if (path_segment === 'content') {
	                val = val.content;
	                val_type = 'value';
	            }
	            else if (path_segment === 'marks') {
	                val = val.marks;
	                val_type = 'range_array';
	            }
	            else if (path_segment === 'annotations') {
	                val = val.annotations;
	                val_type = 'range_array';
	            }
	            else {
	                throw new Error(`Invalid path segment "${path_segment}" for text. Use "content", "marks" or "annotations".`);
	            }
	        }
	        else if (val_type === 'range_array') {
	            val = val[path_segment];
	            val_type = 'range';
	        }
	        else if (val_type === 'range') {
	            if (path_segment === 'node_id') {
	                val = doc.nodes[val.node_id];
	                val_type = 'node';
	            }
	            else if (path_segment === 'start_offset') {
	                val = val.start_offset;
	                val_type = 'value';
	            }
	            else if (path_segment === 'end_offset') {
	                val = val.end_offset;
	                val_type = 'value';
	            }
	            else {
	                throw new Error(`Invalid path segment "${path_segment}" for range. Use "start_offset", "end_offset", or "node_id".`);
	            }
	        }
	    }
	    return val;
	}
	function property_type(schema, type, property) {
	    if (typeof type !== 'string')
	        throw new Error(`Invalid type ${type} provided`);
	    if (typeof property !== 'string')
	        throw new Error(`Invalid property ${property} provided`);
	    if (property === 'type')
	        return 'string';
	    if (property === 'id')
	        return 'string';
	    if (!schema[type])
	        throw new Error(`Type ${type} not found in schema`);
	    if (!schema[type].properties[property])
	        throw new Error(`Property ${property} not found in type ${type}`);
	    return schema[type].properties[property].type;
	}
	function kind(schema, node) {
	    return schema[node.type].kind;
	}
	function inspect(schema, doc, path) {
	    const parent = path.length > 1 ? get(schema, doc, path.slice(0, -1)) : undefined;
	    if (parent?.type) {
	        const property_name = path.at(-1);
	        return {
	            kind: 'property',
	            name: property_name,
	            ...schema[parent.type].properties[property_name]
	        };
	    }
	    else {
	        const node = get(schema, doc, path);
	        return {
	            kind: 'node',
	            id: node.id,
	            type: node.type,
	            properties: schema[node.type]
	        };
	    }
	}
	function create_document_draft(doc) {
	    return {
	        ...doc,
	        nodes: { ...doc.nodes }
	    };
	}
	function apply_op_to_draft(draft, op) {
	    const [type, ...args] = op;
	    if (type === 'set') {
	        const [node_id, property] = args[0];
	        draft.nodes[node_id] = {
	            ...draft.nodes[node_id],
	            [property]: structuredClone(args[1])
	        };
	    }
	    else if (type === 'create') {
	        draft.nodes[args[0].id] = structuredClone(args[0]);
	    }
	    else if (type === 'delete') {
	        delete draft.nodes[args[0]];
	    }
	    return draft;
	}
	function count_references(schema, doc, node_id) {
	    let count = 0;
	    for (const node of Object.values(doc.nodes)) {
	        for (const [property, value] of Object.entries(node)) {
	            if (property === 'id' || property === 'type')
	                continue;
	            const prop_type = property_type(schema, node.type, property);
	            if (prop_type === 'node_array') {
	                count += value.nodes.filter((id) => id === node_id).length;
	            }
	            else if (prop_type === 'node' && value === node_id) {
	                count += 1;
	            }
	            if ((prop_type === 'text' || prop_type === 'node_array') && value) {
	                count += [...value.marks, ...value.annotations].filter((range) => range.node_id === node_id).length;
	            }
	        }
	    }
	    return count;
	}
	function can_switch_mark_type(schema, from_type, to_type) {
	    const from_schema = schema[from_type];
	    const to_schema = schema[to_type];
	    return (from_schema?.kind === 'mark' &&
	        to_schema?.kind === 'mark' &&
	        Object.keys(from_schema.properties ?? {}).length === 0 &&
	        Object.keys(to_schema.properties ?? {}).length === 0);
	}
	function get_selected_ranges(schema, doc, selection, key) {
	    if (selection?.type !== 'text' && selection?.type !== 'node')
	        return [];
	    const range = get_selection_range(selection);
	    if (!range)
	        return [];
	    const annotated_prop = get(schema, doc, selection.path);
	    const ranges = annotated_prop?.[key] ?? [];
	    const is_collapsed = range.start_offset === range.end_offset;
	    return ranges
	        .map((attachment, index) => {
	        const node = doc.nodes[attachment.node_id];
	        return {
	            ...attachment,
	            index,
	            node
	        };
	    })
	        .filter(({ start_offset, end_offset }) => {
	        if (is_collapsed) {
	            return start_offset < range.start_offset && end_offset > range.start_offset;
	        }
	        return start_offset < range.end_offset && end_offset > range.start_offset;
	    });
	}
	function get_selected_marks(schema, doc, selection) {
	    return get_selected_ranges(schema, doc, selection, 'marks');
	}
	function get_selected_annotations(schema, doc, selection) {
	    return get_selected_ranges(schema, doc, selection, 'annotations');
	}
	function get_selected_range_types(selected_ranges) {
	    return new Set(selected_ranges.map(({ node }) => node?.type).filter((type) => Boolean(type)));
	}
	function visit_node_references(schema, node, visit) {
	    const node_schema = schema[node.type];
	    if (!node_schema)
	        return;
	    for (const [property, prop_def] of Object.entries(node_schema.properties)) {
	        const value = node[property];
	        if (value === undefined || value === null)
	            continue;
	        const prop_type = prop_def.type;
	        if (prop_type === 'node_array') {
	            for (const id of value.nodes)
	                visit(id);
	        }
	        else if (prop_type === 'node' && typeof value === 'string') {
	            visit(value);
	        }
	        if ((prop_type === 'text' || prop_type === 'node_array') && value) {
	            for (const range of value.marks)
	                visit(range.node_id);
	            for (const range of value.annotations)
	                visit(range.node_id);
	        }
	    }
	}
	function build_reference_counts(schema, doc) {
	    const counts = new Map();
	    for (const node of Object.values(doc.nodes)) {
	        visit_node_references(schema, node, (id) => {
	            counts.set(id, (counts.get(id) || 0) + 1);
	        });
	    }
	    return counts;
	}
	function get_referencing_node_ids(schema, doc, target_node_ids) {
	    const target_ids = new Set(target_node_ids);
	    const referencing_node_ids = new Set();
	    if (target_ids.size === 0)
	        return [];
	    for (const node of Object.values(doc.nodes)) {
	        for (const [property, value] of Object.entries(node)) {
	            if (property === 'id' || property === 'type')
	                continue;
	            const prop_type = property_type(schema, node.type, property);
	            if (prop_type === 'node_array') {
	                if (value.nodes.some((id) => target_ids.has(id))) {
	                    referencing_node_ids.add(node.id);
	                }
	            }
	            else if (prop_type === 'node' && target_ids.has(value)) {
	                referencing_node_ids.add(node.id);
	            }
	            if ((prop_type === 'text' || prop_type === 'node_array') &&
	                value &&
	                [...value.marks, ...value.annotations].some((range) => target_ids.has(range.node_id))) {
	                referencing_node_ids.add(node.id);
	            }
	        }
	    }
	    return [...referencing_node_ids];
	}
	function validate_selection(selection, session_or_transaction) {
	    if (!selection)
	        return;
	    const selection_type = selection.type;
	    if (!['node', 'text', 'property'].includes(selection_type)) {
	        throw new Error(`Invalid selection type: ${selection_type}`);
	    }
	    if (selection_type === 'node') {
	        const node_array_prop = session_or_transaction.get(selection.path);
	        if (!node_array_prop || !Array.isArray(node_array_prop.nodes)) {
	            throw new Error('Node selection path must point to a node_array');
	        }
	        const max_offset = node_array_prop.nodes.length;
	        if (selection.anchor_offset < 0 || selection.anchor_offset > max_offset) {
	            throw new Error(`Node selection anchor_offset (${selection.anchor_offset}) is out of bounds. Max is ${max_offset}.`);
	        }
	        if (selection.focus_offset < 0 || selection.focus_offset > max_offset) {
	            throw new Error(`Node selection focus_offset (${selection.focus_offset}) is out of bounds. Max is ${max_offset}.`);
	        }
	    }
	    else if (selection_type === 'text') {
	        const text = session_or_transaction.get(selection.path);
	        if (!text || typeof text.content !== 'string') {
	            throw new Error('Text selection path must point to text');
	        }
	        const char_length = get_char_length(text.content);
	        if (selection.anchor_offset < 0 || selection.anchor_offset > char_length) {
	            throw new Error(`Text selection anchor_offset (${selection.anchor_offset}) is out of bounds. Max is ${char_length}.`);
	        }
	        if (selection.focus_offset < 0 || selection.focus_offset > char_length) {
	            throw new Error(`Text selection focus_offset (${selection.focus_offset}) is out of bounds. Max is ${char_length}.`);
	        }
	    }
	    else if (selection_type === 'property') {
	        if (!session_or_transaction.inspect(selection.path)) {
	            throw new Error(`Property selection path not found: ${serialize_path(selection.path)}`);
	        }
	    }
	}

	function break_text_node(tr) {
		const selection = tr.selection;
		if (selection.type !== 'text') return false;
		const node = tr.get(selection.path.slice(0, -1));
		if (tr.kind(node) !== 'text') return false;
		const is_inside_node_array = tr.inspect(selection.path.slice(0, -2))?.type === 'node_array';
		if (!is_inside_node_array) return false;
		const node_array_prop = String(selection.path.at(-3));
		const node_array_node = tr.get(selection.path.slice(0, -3));
		if (selection.anchor_offset !== selection.focus_offset) {
			tr.delete_selection();
		}
		const split_at_position = tr.selection.anchor_offset;
		const content = tr.get(selection.path);
		const [left_text, right_text] = split_text(content, split_at_position);
		tr.set([node.id, 'content'], left_text);
		const node_insert_position = {
			type: 'node',
			path: tr.selection.path.slice(0, -2),
			anchor_offset: tr.selection.path.at(-2) + 1,
			focus_offset: tr.selection.path.at(-2) + 1
		};
		const node_array_property_definition = tr.schema[node_array_node.type].properties[node_array_prop];
		const target_node_type = get_default_node_type(node_array_property_definition);
		if (!target_node_type) {
			console.warn('Cannot determine target node type for break_text_node - no default_ref_type and multiple node_types');
			return false;
		}
		tr.set_selection(node_insert_position);
		tr.config.inserters[target_node_type](tr, right_text);
		return true;
	}
	function join_text_node(tr) {
		const selection = tr.selection;
		if (selection.type !== 'text') return false;
		const node = tr.get(selection.path.slice(0, -1));
		if (tr.kind(node) !== 'text') return false;
		const is_inside_node_array = tr.inspect(selection.path.slice(0, -2))?.type === 'node_array';
		if (!is_inside_node_array) return false;
		const node_index = tr.selection.path.at(-2);
		let can_join = false;
		let predecessor_node = null;
		if (node_index > 0) {
			const previous_text_path = [...tr.selection.path.slice(0, -2), node_index - 1];
			predecessor_node = tr.get(previous_text_path);
			can_join = predecessor_node !== null && tr.kind(predecessor_node) === 'text';
		}
		if (!can_join && node.content.content === '') {
			tr.set_selection({
				type: 'node',
				path: tr.selection.path.slice(0, -2),
				anchor_offset: node_index,
				focus_offset: node_index + 1
			});
			tr.delete_selection();
			return true;
		}
		if (!can_join || !predecessor_node) {
			return false;
		}
		const previous_text_path = [...tr.selection.path.slice(0, -2), node_index - 1];
		const joined_text = join_text(predecessor_node.content, node.content);
		const caret_position = get_char_length(predecessor_node.content.content);
		tr.set([predecessor_node.id, 'content'], joined_text);
		tr.set_selection({
			type: 'node',
			path: tr.selection.path.slice(0, -2),
			anchor_offset: node_index,
			focus_offset: node_index + 1
		});
		tr.delete_selection();
		tr.set_selection({
			type: 'text',
			path: [...previous_text_path, 'content'],
			anchor_offset: caret_position,
			focus_offset: caret_position
		});
		return true;
	}
	function insert_default_node(tr) {
		const selection = tr.selection;
		if (selection?.type !== 'node' || selection.anchor_offset !== selection.focus_offset) {
			return false;
		}
		const path = selection.path;
		const node_array_node = tr.get(path.slice(0, -1));
		const property_name = String(path.at(-1));
		const property_definition = tr.schema[node_array_node.type].properties[property_name];
		const default_type = get_default_node_type(property_definition);
		if (tr.config?.inserters?.[default_type]) {
			tr.config.inserters[default_type](tr);
			return true;
		} else {
			throw new Error(`No inserter function available for default node type '${default_type}'`);
		}
	}

	function is_range_within_bounds(range, length) {
		return Number.isInteger(range.start_offset) && Number.isInteger(range.end_offset) && range.start_offset >= 0 && range.start_offset < range.end_offset && range.end_offset <= length;
	}
	class Transaction {
		schema;
		doc;
		selection;
		config;
		ops;
		inverse_ops;
		selection_before;
		created_node_ids;
		modified_node_ids;
		deleted_node_ids;
		changed_node_types;
		constructor(schema, doc, selection, config) {
			this.schema = schema;
			this.doc = create_document_draft(doc);
			this.selection = selection;
			this.config = config;
			this.ops = [];
			this.inverse_ops = [];
			this.selection_before = selection;
			this.created_node_ids = [];
			this.modified_node_ids = [];
			this.deleted_node_ids = [];
			this.changed_node_types = false;
		}
		get(path) {
			return get(this.schema, this.doc, path);
		}
		property_type(type, property) {
			return property_type(this.schema, type, property);
		}
		kind(node) {
			return kind(this.schema, node);
		}
		inspect(path) {
			return inspect(this.schema, this.doc, path);
		}
		generate_id() {
			const id = this.config?.generate_id
				? this.config.generate_id()
				: `node_${crypto.randomUUID()}`;
			if (!is_id_valid(id)) {
				throw new Error(`Generated node id ${JSON.stringify(id)} is invalid. Node ids must be non-empty strings that start with a letter or underscore, contain only letters, numbers, underscores, or dashes, and must not contain "__".`);
			}
			return id;
		}
		validate_node(node) {
			validate_node(node, this.schema, this.doc.nodes, { require_references: false });
		}
		get_referenced_nodes(node_id) {
			return traverse_ids(node_id, this.schema, this.doc.nodes).slice(0, -1);
		}
		get available_mark_types() {
			if (this.selection?.type !== 'text' && this.selection?.type !== 'node') return [];
			const property_definition = this.inspect(this.selection.path);
			return property_definition.mark_types || [];
		}
		get available_annotation_types() {
			if (this.selection?.type !== 'text' && this.selection?.type !== 'node') return [];
			const property_definition = this.inspect(this.selection.path);
			return property_definition.annotation_types || [];
		}
		get selected_marks() {
			return get_selected_marks(this.schema, this.doc, this.selection);
		}
		get active_mark() {
			return this.selected_marks.length === 1 ? this.selected_marks[0] : null;
		}
		get selected_annotations() {
			return get_selected_annotations(this.schema, this.doc, this.selection);
		}
		get active_annotation() {
			return this.selected_annotations.length === 1 ? this.selected_annotations[0] : null;
		}
		_apply_op(op) {
			apply_op_to_draft(this.doc, op);
		}
		_track_node_id(node_ids, node_id) {
			if (!node_ids.includes(node_id)) node_ids.push(node_id);
		}
		set(path, value) {
			const path_info = this.inspect(path);
			if (path_info?.kind !== 'property') {
				throw new Error(`Transaction.set requires a path that points to a property, got ${JSON.stringify(path)}`);
			}
			const node = this.get(path.slice(0, -1));
			const normalized_path = [node.id, path.at(-1)];
			const property_key = path.at(-1);
			const property_key_str = String(property_key);
			const previous_value = structuredClone(snapshot(node[property_key_str]));
			const prop_type = this.property_type(node.type, property_key_str);
			let removed_node_ids = [];
			if (prop_type === 'node' && typeof previous_value === 'string' && previous_value !== value) {
				removed_node_ids = [previous_value];
			} else if (prop_type === 'node_array') {
				const previous_node_ids = previous_value.nodes;
				const next_node_ids = new Set(value.nodes);
				removed_node_ids = previous_node_ids.filter((id) => !next_node_ids.has(id));
			}
			const op = ['set', normalized_path, value];
			this.ops.push(op);
			this.inverse_ops.push(['set', normalized_path, previous_value]);
			this._apply_op(op);
			this._track_node_id(this.modified_node_ids, node.id);
			if (property_key_str === 'type') this.changed_node_types = true;
			if (removed_node_ids.length > 0) {
				this._cascade_delete_unreferenced_nodes(removed_node_ids);
			}
			return this;
		}
		build(node_id, nodes) {
			const depth_first_nodes = traverse(node_id, this.schema, nodes);
			const id_map = {};
			for (const node of depth_first_nodes) {
				const new_id = this.generate_id();
				id_map[node.id] = new_id;
				let new_node = { ...node, id: new_id };
				const node_schema = this.schema[node.type];
				for (const [property_name, property_definition] of Object.entries(node_schema.properties)) {
					const prop_type = property_definition.type;
					const value = new_node[property_name];
					const remap_ranges = (ranges) => (ranges ?? []).map(({ start_offset, end_offset, node_id }) => {
						return {
							start_offset,
							end_offset,
							node_id: id_map[node_id] || node_id
						};
					});
					if (prop_type === 'node_array' && value && typeof value === 'object') {
						new_node[property_name] = {
							nodes: value.nodes.map((ref_id) => id_map[ref_id]),
							marks: remap_ranges(value.marks),
							annotations: remap_ranges(value.annotations)
						};
					} else if (prop_type === 'node' && typeof value === 'string') {
						new_node[property_name] = id_map[value];
					} else if (prop_type === 'text' && value) {
						new_node[property_name] = {
							content: value.content,
							marks: remap_ranges(value.marks),
							annotations: remap_ranges(value.annotations)
						};
					}
				}
				new_node = fill_node_defaults(new_node, this.schema);
				this.create(new_node);
			}
			return id_map[depth_first_nodes.at(-1).id];
		}
		create(node) {
			const node_with_defaults = fill_node_defaults(node, this.schema);
			this.validate_node(node_with_defaults);
			if (this.get(node_with_defaults.id)) {
				throw new Error('Node with id ' + node_with_defaults.id + ' already exists');
			}
			const op = ['create', node_with_defaults];
			this.ops.push(op);
			this.inverse_ops.push(['delete', node_with_defaults.id]);
			this._apply_op(op);
			this._track_node_id(this.created_node_ids, node_with_defaults.id);
			return this;
		}
		delete(id) {
			const previous_value = this.get(id);
			if (!previous_value) {
				console.warn(`Deletion of node ${id} skipped, as it does not exist.`);
				return this;
			}
			const referenced_nodes = this.get_referenced_nodes(id);
			const op = ['delete', id];
			this.ops.push(op);
			this.inverse_ops.push(['create', previous_value]);
			this._apply_op(op);
			this._track_node_id(this.deleted_node_ids, id);
			this._cascade_delete_unreferenced_nodes(referenced_nodes);
			return this;
		}
		set_selection(selection) {
			this._validate_selection(selection);
			this.selection = selection;
			return this;
		}
		_validate_selection(selection) {
			validate_selection(selection, this);
		}
		toggle_mark(mark_type, mark_properties) {
			if (this.selection.type !== 'text' && this.selection.type !== 'node') return this;
			if (this.selection.type === 'node' && is_selection_collapsed(this.selection)) return this;
			if (!this.available_mark_types.includes(mark_type)) {
				console.warn(`Mark type ${mark_type} is not allowed here.`);
				return this;
			}
			const range = get_selection_range(this.selection);
			if (!range) return this;
			const annotated_value = structuredClone(snapshot(this.get(this.selection.path)));
			const selected_marks = this.selected_marks;
			const selected_mark_types = get_selected_range_types(selected_marks);
			if (selected_mark_types.size > 1) return this;
			if (selected_marks.length === 0) {
				if (is_selection_collapsed(this.selection)) {
					return this;
				}
				const new_mark_node = { id: this.generate_id(), type: mark_type, ...mark_properties };
				this.create(new_mark_node);
				annotated_value.marks.push({
					start_offset: range.start_offset,
					end_offset: range.end_offset,
					node_id: new_mark_node.id
				});
				this.set(this.selection.path, annotated_value);
				return this;
			}
			const first_selected_mark = selected_marks[0];
			const selected_mark_type = first_selected_mark.node.type;
			if (selected_mark_type === mark_type) {
				const selected_indices = new Set(selected_marks.map(({ index }) => index));
				const removed_node_ids = selected_marks.map(({ node_id }) => node_id);
				annotated_value.marks = annotated_value.marks.filter((_, index) => !selected_indices.has(index));
				this.set(this.selection.path, annotated_value);
				this._cascade_delete_unreferenced_nodes(removed_node_ids);
				return this;
			}
			if (selected_marks.length === 1 && can_switch_mark_type(this.schema, selected_mark_type, mark_type)) {
				const selected_mark = first_selected_mark;
				this.set([selected_mark.node_id, 'type'], mark_type);
				this.set_selection({
					type: this.selection.type,
					path: this.selection.path,
					anchor_offset: selected_mark.start_offset,
					focus_offset: selected_mark.end_offset
				});
				return this;
			}
			return this;
		}
		toggle_annotation(annotation_type, annotation_properties) {
			if (this.selection.type !== 'text' && this.selection.type !== 'node') return this;
			if (this.selection.type === 'node' && is_selection_collapsed(this.selection)) return this;
			if (!this.available_annotation_types.includes(annotation_type)) {
				console.warn(`Annotation type ${annotation_type} is not allowed here.`);
				return this;
			}
			const range = get_selection_range(this.selection);
			if (!range) return this;
			const annotated_value = structuredClone(snapshot(this.get(this.selection.path)));
			const selected_annotations = this.selected_annotations.filter(({ node }) => node?.type === annotation_type);
			if (selected_annotations.length === 0) {
				if (is_selection_collapsed(this.selection)) {
					return this;
				}
				const new_annotation_node = {
					id: this.generate_id(),
					type: annotation_type,
					...annotation_properties
				};
				this.create(new_annotation_node);
				annotated_value.annotations.push({
					start_offset: range.start_offset,
					end_offset: range.end_offset,
					node_id: new_annotation_node.id
				});
				this.set(this.selection.path, annotated_value);
				return this;
			}
			const selected_indices = new Set(selected_annotations.map(({ index }) => index));
			const removed_node_ids = selected_annotations.map(({ node_id }) => node_id);
			annotated_value.annotations = annotated_value.annotations.filter((_, index) => !selected_indices.has(index));
			this.set(this.selection.path, annotated_value);
			this._cascade_delete_unreferenced_nodes(removed_node_ids);
			return this;
		}
		delete_selection(direction = 'backward') {
			if (!this.selection) return this;
			if (this.selection.type === 'property') {
				this.config.handle_property_deletion?.(this, this.selection.path);
				return this;
			}
			const path = this.selection.path;
			let start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			let end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
			let length = 0;
			if (this.selection?.type === 'text') {
				const text_content = this.get(this.selection.path).content;
				length = get_char_length(text_content);
			} else if (this.selection?.type === 'node') {
				const node_array = this.get(this.selection.path);
				length = node_array.nodes.length;
			}
			if (start === end) {
				if (direction === 'backward' && start > 0) {
					start = start - 1;
				} else if (direction === 'forward' && end < length) {
					end = end + 1;
				} else if (direction === 'backward' && start === 0) {
					join_text_node(this);
					return this;
				} else if (direction === 'forward' && end === length) {
					const node_index = this.selection.path.at(-2);
					const successor_node = this.get([...this.selection.path.slice(0, -2), node_index + 1]);
					if (successor_node && this.kind(successor_node) === 'text') {
						this.set_selection({
							type: 'text',
							path: [
								...this.selection.path.slice(0, -2),
								node_index + 1,
								'content'
							],
							anchor_offset: 0,
							focus_offset: 0
						});
						join_text_node(this);
					}
					return this;
				}
			}
			if (this.selection.type === 'node') {
				const current_value = structuredClone(snapshot(this.get(path)));
				const node_array = [...current_value.nodes];
				const deletion_length = end - start;
				node_array.splice(start, deletion_length);
				const marks_result = adjust_ranges_for_deletion(current_value.marks, start, end);
				const annotations_result = adjust_ranges_for_deletion(current_value.annotations, start, end);
				this.set(path, {
					nodes: node_array,
					marks: marks_result.ranges,
					annotations: annotations_result.ranges
				});
				this._cascade_delete_unreferenced_nodes([
					...marks_result.removed_node_ids,
					...annotations_result.removed_node_ids
				]);
				this.selection = {
					type: 'node',
					path,
					anchor_offset: start,
					focus_offset: start
				};
			} else if (this.selection.type === 'text') {
				const path = this.selection.path;
				const text = structuredClone(snapshot(this.get(path)));
				const original_text = text.content;
				text.content = char_slice(original_text, 0, start) + char_slice(original_text, end, get_char_length(original_text));
				const marks_result = adjust_ranges_for_deletion(text.marks, start, end);
				const annotations_result = adjust_ranges_for_deletion(text.annotations, start, end);
				text.marks = marks_result.ranges;
				text.annotations = annotations_result.ranges;
				this.set(path, text);
				this._cascade_delete_unreferenced_nodes([
					...marks_result.removed_node_ids,
					...annotations_result.removed_node_ids
				]);
				this.selection = {
					type: 'text',
					path,
					anchor_offset: start,
					focus_offset: start
				};
			}
			return this;
		}
		insert_nodes(node_ids, marks = [], annotations = [], nodes = {}) {
			if (this.selection.type !== 'node') return this;
			if (this.selection.anchor_offset !== this.selection.focus_offset) {
				this.delete_selection();
			}
			const path = this.selection.path;
			const current_value = structuredClone(snapshot(this.get(path)));
			const node_array = [...current_value.nodes];
			const start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			let next_marks = adjust_ranges_for_insertion(current_value.marks, start, node_ids.length);
			let next_annotations = adjust_ranges_for_insertion(current_value.annotations, start, node_ids.length);
			node_array.splice(start, 0, ...node_ids);
			this.selection = {
				type: 'node',
				path: [...this.selection.path],
				anchor_offset: start,
				focus_offset: start + node_ids.length
			};
			const property_definition = this.inspect(path);
			if (!this.active_mark && marks.length > 0 && are_ranges_exclusive(marks, node_ids.length)) {
				const restored_marks = marks.map((mark) => {
					const mark_node = nodes[mark.node_id];
					if (!property_definition.mark_types?.includes(mark_node?.type)) return null;
					const new_mark_node_id = this.build(mark.node_id, nodes);
					return {
						start_offset: start + mark.start_offset,
						end_offset: start + mark.end_offset,
						node_id: new_mark_node_id
					};
				}).filter((mark) => mark !== null);
				const combined_marks = next_marks.concat(restored_marks);
				if (are_ranges_exclusive(combined_marks)) {
					next_marks = combined_marks;
				} else {
					for (const mark of restored_marks) {
						this.delete(mark.node_id);
					}
				}
			}
			const restored_annotations = annotations.map((annotation) => {
				if (!is_range_within_bounds(annotation, node_ids.length)) return null;
				const annotation_node = nodes[annotation.node_id];
				if (!property_definition.annotation_types?.includes(annotation_node?.type)) return null;
				const new_annotation_node_id = this.build(annotation.node_id, nodes);
				return {
					start_offset: start + annotation.start_offset,
					end_offset: start + annotation.end_offset,
					node_id: new_annotation_node_id
				};
			}).filter((annotation) => annotation !== null);
			next_annotations = next_annotations.concat(restored_annotations);
			this.set(path, {
				nodes: node_array,
				marks: next_marks,
				annotations: next_annotations
			});
			return this;
		}
		insert_text(replaced_text, marks = [], annotations = [], nodes = {}) {
			if (this.selection?.type !== 'text') return this;
			if (!is_selection_collapsed(this.selection)) {
				this.delete_selection();
			}
			const text_value = structuredClone(snapshot(this.get(this.selection.path)));
			const range = get_selection_range(this.selection);
			const current_text = text_value.content;
			text_value.content = char_slice(current_text, 0, range.start_offset) + replaced_text + char_slice(current_text, range.end_offset);
			const delta = get_char_length(replaced_text);
			text_value.marks = adjust_ranges_for_insertion(text_value.marks, range.start_offset, delta);
			text_value.annotations = adjust_ranges_for_insertion(text_value.annotations, range.start_offset, delta);
			this.set(this.selection.path, text_value);
			const new_selection = {
				type: 'text',
				path: this.selection.path,
				anchor_offset: range.start_offset + get_char_length(replaced_text),
				focus_offset: range.start_offset + get_char_length(replaced_text)
			};
			this.selection = new_selection;
			const text_property_definition = this.inspect(this.selection.path);
			const next_text = structuredClone(text_value);
			let text_changed = false;
			if (!this.active_mark && marks.length > 0 && are_ranges_exclusive(marks, delta)) {
				const restored_marks = marks.map((mark) => {
					const original_mark_node = nodes[mark.node_id];
					if (text_property_definition.mark_types?.includes(original_mark_node?.type)) {
						const new_mark_node_id = this.build(mark.node_id, nodes);
						return {
							start_offset: range.start_offset + mark.start_offset,
							end_offset: range.start_offset + mark.end_offset,
							node_id: new_mark_node_id
						};
					}
					return null;
				}).filter((mark) => mark !== null);
				const combined_marks = text_value.marks.concat(restored_marks);
				if (are_ranges_exclusive(combined_marks)) {
					next_text.marks = combined_marks;
					text_changed = true;
				} else {
					for (const mark of restored_marks) {
						this.delete(mark.node_id);
					}
				}
			}
			if (annotations.length > 0) {
				const restored_annotations = annotations.map((annotation) => {
					if (!is_range_within_bounds(annotation, delta)) return null;
					const original_annotation_node = nodes[annotation.node_id];
					if (text_property_definition.annotation_types?.includes(original_annotation_node?.type)) {
						const new_annotation_node_id = this.build(annotation.node_id, nodes);
						return {
							start_offset: range.start_offset + annotation.start_offset,
							end_offset: range.start_offset + annotation.end_offset,
							node_id: new_annotation_node_id
						};
					}
					return null;
				}).filter((annotation) => annotation !== null);
				if (restored_annotations.length > 0) {
					next_text.annotations = text_value.annotations.concat(restored_annotations);
					text_changed = true;
				}
			}
			if (text_changed) {
				this.set(this.selection.path, next_text);
			}
			return this;
		}
		_cascade_delete_unreferenced_nodes(potentially_orphaned_nodes) {
			if (potentially_orphaned_nodes.length === 0) return;
			const ref_counts = build_reference_counts(this.schema, this.doc);
			const nodes_to_delete = {};
			const to_check = [...potentially_orphaned_nodes];
			while (to_check.length > 0) {
				const node_id = to_check.pop();
				if (!node_id || nodes_to_delete[node_id]) continue;
				if ((ref_counts.get(node_id) || 0) === 0) {
					nodes_to_delete[node_id] = true;
					const node = this.doc.nodes[node_id];
					if (node) {
						visit_node_references(this.schema, node, (referenced_id) => {
							const count = ref_counts.get(referenced_id);
							if (count !== undefined) ref_counts.set(referenced_id, count - 1);
							to_check.push(referenced_id);
						});
					}
				}
			}
			for (const node_id of Object.keys(nodes_to_delete)) {
				const previous_value = this.get([node_id]);
				if (previous_value) {
					const op = ['delete', node_id];
					this.ops.push(op);
					this.inverse_ops.push(['create', previous_value]);
					this._apply_op(op);
					this._track_node_id(this.deleted_node_ids, node_id);
				}
			}
		}
	}

	const BATCH_WINDOW_MS = 1000;
	class Session {
		#selection = state(null);
		#schema = state();
		get schema() {
			return get$1(this.#schema);
		}
		set schema(value) {
			set(this.#schema, value);
		}
		#doc = state();
		get doc() {
			return get$1(this.#doc);
		}
		set doc(value) {
			set(this.#doc, value);
		}
		#config = state({});
		get config() {
			return get$1(this.#config);
		}
		set config(value) {
			set(this.#config, value);
		}
		#history = state([]);
		get history() {
			return get$1(this.#history);
		}
		set history(value) {
			set(this.#history, value);
		}
		#history_index = state(-1);
		get history_index() {
			return get$1(this.#history_index);
		}
		set history_index(value) {
			set(this.#history_index, value);
		}
		#last_batch_started = state(undefined);
		get last_batch_started() {
			return get$1(this.#last_batch_started);
		}
		set last_batch_started(value) {
			set(this.#last_batch_started, value);
		}
		#commands = state({});
		get commands() {
			return get$1(this.#commands);
		}
		set commands(value) {
			set(this.#commands, value);
		}
		#keymap = state({});
		get keymap() {
			return get$1(this.#keymap);
		}
		set keymap(value) {
			set(this.#keymap, value);
		}
		#can_undo = user_derived(() => this.history_index >= 0);
		get can_undo() {
			return get$1(this.#can_undo);
		}
		set can_undo(value) {
			set(this.#can_undo, value);
		}
		#can_redo = user_derived(() => this.history_index < this.history.length - 1);
		get can_redo() {
			return get$1(this.#can_redo);
		}
		set can_redo(value) {
			set(this.#can_redo, value);
		}
		#selected_node = user_derived(() => this.get_selected_node());
		get selected_node() {
			return get$1(this.#selected_node);
		}
		set selected_node(value) {
			set(this.#selected_node, value);
		}
		#available_mark_types = user_derived(() => this.get_available_mark_types());
		get available_mark_types() {
			return get$1(this.#available_mark_types);
		}
		set available_mark_types(value) {
			set(this.#available_mark_types, value);
		}
		#available_annotation_types = user_derived(() => this.get_available_annotation_types());
		get available_annotation_types() {
			return get$1(this.#available_annotation_types);
		}
		set available_annotation_types(value) {
			set(this.#available_annotation_types, value);
		}
		#selected_marks = user_derived(() => get_selected_marks(this.schema, this.doc, this.selection));
		get selected_marks() {
			return get$1(this.#selected_marks);
		}
		set selected_marks(value) {
			set(this.#selected_marks, value);
		}
		#active_mark = user_derived(() => this.selected_marks.length === 1 ? this.selected_marks[0] : null);
		get active_mark() {
			return get$1(this.#active_mark);
		}
		set active_mark(value) {
			set(this.#active_mark, value);
		}
		#selected_annotations = user_derived(() => get_selected_annotations(this.schema, this.doc, this.selection));
		get selected_annotations() {
			return get$1(this.#selected_annotations);
		}
		set selected_annotations(value) {
			set(this.#selected_annotations, value);
		}
		#active_annotation = user_derived(() => this.selected_annotations.length === 1 ? this.selected_annotations[0] : null);
		get active_annotation() {
			return get$1(this.#active_annotation);
		}
		set active_annotation(value) {
			set(this.#active_annotation, value);
		}
		constructor(schema, doc, config, options = {}) {
			validate_document_schema(schema);
			this.schema = schema;
			this.doc = doc;
			this.config = config;
			validate_document(this.doc, this.schema);
			validate_config_components(this.schema, this.config);
			this.selection = options.selection ?? null;
		}
		get selection() {
			return get$1(this.#selection);
		}
		set selection(value) {
			this._validate_selection(value);
			set(this.#selection, value);
		}
		_validate_selection(selection) {
			validate_selection(selection, this);
		}
		get document_id() {
			return this.doc.document_id;
		}
		validate_transaction_result(transaction) {
			const doc = transaction.doc;
			const affected_node_ids = new Set([
				...transaction.created_node_ids,
				...transaction.modified_node_ids
			]);
			if (transaction.deleted_node_ids.length > 0 || transaction.changed_node_types) {
				const scan_targets = new Set([
					...transaction.created_node_ids,
					...transaction.modified_node_ids,
					...transaction.deleted_node_ids
				]);
				for (const node_id of get_referencing_node_ids(this.schema, doc, scan_targets)) {
					affected_node_ids.add(node_id);
				}
			}
			for (const node_id of affected_node_ids) {
				const node = doc.nodes[node_id];
				if (node) validate_node(node, this.schema, doc.nodes);
			}
		}
		generate_id() {
			const id = this.config?.generate_id
				? this.config.generate_id()
				: `node_${crypto.randomUUID()}`;
			if (!is_id_valid(id)) {
				throw new Error(`Generated node id ${JSON.stringify(id)} is invalid. Node ids must be non-empty strings that start with a letter or underscore, contain only letters, numbers, underscores, or dashes, and must not contain "__".`);
			}
			return id;
		}
		initialize_commands(context) {
			if (this.config?.create_commands_and_keymap) {
				const { commands, keymap } = this.config.create_commands_and_keymap(context);
				this.commands = commands;
				this.keymap = keymap;
			}
		}
		get_available_mark_types() {
			if (this.selection?.type !== 'text' && this.selection?.type !== 'node') return [];
			const property_definition = this.inspect(this.selection.path);
			return property_definition.mark_types || [];
		}
		get_available_annotation_types() {
			if (this.selection?.type !== 'text' && this.selection?.type !== 'node') return [];
			const property_definition = this.inspect(this.selection.path);
			return property_definition.annotation_types || [];
		}
		get_selected_node() {
			if (!this.selection) return null;
			if (this.selection.type === 'node') {
				const start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
				const end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
				if (end - start !== 1) return null;
				const node_array = this.get(this.selection.path);
				const node_id = node_array.nodes[start];
				return node_id ? this.get(node_id) : null;
			} else {
				const owner_node_path = this.selection?.path?.slice(0, -1);
				if (!owner_node_path) return null;
				const owner_node = this.get(owner_node_path);
				return owner_node;
			}
		}
		get tr() {
			return new Transaction(this.schema, this.doc, this.selection, this.config);
		}
		apply(transaction, { batch = false } = {}) {
			this.validate_transaction_result(transaction);
			if (transaction.ops.length > 0) {
				this.doc = transaction.doc;
			}
			this.selection = structuredClone(transaction.selection);
			if (this.history_index < this.history.length - 1) {
				this.history = this.history.slice(0, this.history_index + 1);
			}
			const now = Date.now();
			const should_batch = batch && this.last_batch_started !== undefined && now - this.last_batch_started < BATCH_WINDOW_MS;
			if (should_batch) {
				const last_entry = this.history[this.history_index];
				last_entry.ops.push(...transaction.ops);
				last_entry.inverse_ops.push(...transaction.inverse_ops);
				last_entry.selection_after = this.selection;
				this.history = [...this.history];
			} else {
				this.history = [
					...this.history,
					{
						ops: transaction.ops,
						inverse_ops: transaction.inverse_ops,
						selection_before: transaction.selection_before,
						selection_after: this.selection
					}
				];
				this.history_index = this.history_index + 1;
				if (batch) {
					this.last_batch_started = now;
				} else {
					this.last_batch_started = undefined;
				}
			}
			return this;
		}
		undo() {
			if (this.history_index < 0) {
				return;
			}
			const change = this.history[this.history_index];
			const doc = create_document_draft(this.doc);
			change.inverse_ops.slice().reverse().forEach((op) => {
				apply_op_to_draft(doc, op);
			});
			this.doc = doc;
			this.selection = change.selection_before;
			this.history_index = this.history_index - 1;
			this.last_batch_started = undefined;
			return this;
		}
		redo() {
			if (this.history_index >= this.history.length - 1) {
				return;
			}
			this.history_index = this.history_index + 1;
			const change = this.history[this.history_index];
			const doc = create_document_draft(this.doc);
			change.ops.forEach((op) => {
				apply_op_to_draft(doc, op);
			});
			this.doc = doc;
			this.selection = change.selection_after;
			this.last_batch_started = undefined;
			return this;
		}
		get(path) {
			return get(this.schema, this.doc, path);
		}
		inspect(path) {
			return inspect(this.schema, this.doc, path);
		}
		kind(node) {
			return kind(this.schema, node);
		}
		can_insert(node_type, selection = this.selection) {
			if (selection?.type === 'node') {
				const property_definition = this.inspect(selection.path);
				if (property_definition.node_types.includes(node_type)) {
					return true;
				}
			}
			let next_node_insert_caret = this.get_next_node_insert_caret(selection);
			if (!next_node_insert_caret) return false;
			return this.can_insert(node_type, next_node_insert_caret);
		}
		get_next_node_insert_caret(selection = this.selection) {
			if (!selection || selection.path.length <= 2) {
				return null;
			}
			const node_offset = selection.path.at(-2) + 1;
			return {
				type: 'node',
				path: selection.path.slice(0, -2),
				anchor_offset: node_offset,
				focus_offset: node_offset
			};
		}
		get_selected_text() {
			if (this.selection?.type !== 'text') return null;
			const selection_start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			const selection_end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
			const text_value = this.get(this.selection.path);
			const selected_text = char_slice(text_value.content, selection_start, selection_end);
			const nodes = {};
			const clip_ranges = (ranges) => ranges.map((range) => {
				if (selection_start < range.end_offset && selection_end > range.start_offset) {
					const sub_graph = this.traverse(range.node_id);
					for (const node of sub_graph) {
						if (!nodes[node.id]) {
							nodes[node.id] = node;
						}
					}
					return {
						start_offset: Math.max(range.start_offset - selection_start, 0),
						end_offset: Math.min(range.end_offset - selection_start, selection_end - selection_start),
						node_id: range.node_id
					};
				} else {
					return null;
				}
			}).filter((range) => range !== null);
			const marks = clip_ranges(text_value.marks);
			const annotations = clip_ranges(text_value.annotations);
			return { content: selected_text, marks, annotations, nodes };
		}
		get_selected_annotated_nodes() {
			if (this.selection?.type !== 'node') return null;
			const selection_start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			const selection_end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
			const node_array = this.get(this.selection.path);
			const main_nodes = node_array.nodes.slice(selection_start, selection_end);
			const nodes = {};
			const add_subgraph = (node_id) => {
				for (const node of this.traverse(node_id)) {
					if (!nodes[node.id]) nodes[node.id] = node;
				}
			};
			for (const node_id of main_nodes) add_subgraph(node_id);
			const clip_ranges = (ranges) => ranges.map((range) => {
				if (selection_start >= range.end_offset || selection_end <= range.start_offset) {
					return null;
				}
				add_subgraph(range.node_id);
				return {
					start_offset: Math.max(range.start_offset - selection_start, 0),
					end_offset: Math.min(range.end_offset - selection_start, selection_end - selection_start),
					node_id: range.node_id
				};
			}).filter((range) => range !== null);
			const marks = clip_ranges(node_array.marks);
			const annotations = clip_ranges(node_array.annotations);
			return { nodes, main_nodes, marks, annotations };
		}
		get_selected_plain_text() {
			if (this.selection?.type !== 'text') return null;
			const start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			const end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
			const text = this.get(this.selection.path);
			return char_slice(text.content, start, end);
		}
		get_selected_nodes() {
			if (this.selection?.type !== 'node') return null;
			const start = Math.min(this.selection.anchor_offset, this.selection.focus_offset);
			const end = Math.max(this.selection.anchor_offset, this.selection.focus_offset);
			const node_array = this.get(this.selection.path);
			return node_array.nodes.slice(start, end);
		}
		select_parent() {
			if (!this.selection) return;
			if (['text', 'property'].includes(this.selection.type)) {
				if (this.selection.path.length > 3) {
					const parent_path = this.selection.path.slice(0, -2);
					const current_index = this.selection.path[this.selection.path.length - 2];
					this.selection = {
						type: 'node',
						path: parent_path,
						anchor_offset: current_index,
						focus_offset: current_index + 1
					};
				} else {
					this.selection = null;
				}
			} else if (this.selection.type === 'node') {
				if (this.selection.path.length > 3) {
					const parent_path = this.selection.path.slice(0, -2);
					const current_index = this.selection.path[this.selection.path.length - 2];
					this.selection = {
						type: 'node',
						path: parent_path,
						anchor_offset: current_index,
						focus_offset: current_index + 1
					};
				} else {
					this.selection = null;
				}
			} else {
				this.selection = null;
			}
		}
		traverse(node_id) {
			return traverse(node_id, this.schema, this.doc.nodes);
		}
		to_json() {
			const nodes_array = this.traverse(this.document_id);
			const nodes = Object.fromEntries(nodes_array.map((node) => [node.id, node]));
			return { document_id: this.document_id, nodes };
		}
		property_type(type, property) {
			return property_type(this.schema, type, property);
		}
		count_references(node_id) {
			return count_references(this.schema, this.doc, node_id);
		}
		get_referenced_nodes(node_id) {
			return traverse_ids(node_id, this.schema, this.doc.nodes).slice(0, -1);
		}
	}

	class Command {
		context;
		#disabled = user_derived((
		) => !this.is_enabled());
		get disabled() {
			return get$1(this.#disabled);
		}
		set disabled(value) {
			set(this.#disabled, value);
		}
		constructor(context) {
			this.context = context;
		}
		is_enabled() {
			return true;
		}
		execute() {
			throw new Error('Not implemented');
		}
	}class UndoCommand extends Command {
		is_enabled() {
			return this.context.editable && this.context.session.can_undo;
		}
		execute() {
			this.context.session.undo();
		}
	}
	class RedoCommand extends Command {
		is_enabled() {
			return this.context.editable && this.context.session.can_redo;
		}
		execute() {
			this.context.session.redo();
		}
	}
	class SelectParentCommand extends Command {
		is_enabled() {
			return Boolean(this.context.editable && this.context.session.selection && this.context.session.selection.path.length > 3);
		}
		execute() {
			this.context.session.select_parent();
		}
	}
	class ToggleMarkCommand extends Command {
		node_type;
		constructor(node_type, context) {
			super(context);
			this.node_type = node_type;
		}
		#active = user_derived(() => this.is_active());
		get active() {
			return get$1(this.#active);
		}
		set active(value) {
			set(this.#active, value);
		}
		is_active() {
			const selected_marks = this.context.session.selected_marks;
			return selected_marks.length > 0 && selected_marks.every(({ node }) => node?.type === this.node_type);
		}
		is_enabled() {
			const { session, editable } = this.context;
			const selection = session.selection;
			const is_valid_selection = selection?.type === 'text' || selection?.type === 'node' && !is_selection_collapsed(selection);
			const mark_type_is_allowed = session.available_mark_types.includes(this.node_type);
			const selected_marks = session.selected_marks;
			const selected_mark_types = get_selected_range_types(selected_marks);
			if (!editable || !is_valid_selection || !mark_type_is_allowed) return false;
			if (selected_mark_types.size > 1) return false;
			if (selected_marks.length === 0) {
				return Boolean(selection && !is_selection_collapsed(selection));
			}
			const first_selected_mark = selected_marks[0];
			const selected_mark_type = first_selected_mark.node.type;
			if (selected_mark_type === this.node_type) return true;
			if (selected_marks.length !== 1) return false;
			return can_switch_mark_type(session.schema, selected_mark_type, this.node_type);
		}
		execute() {
			this.context.session.apply(this.context.session.tr.toggle_mark(this.node_type));
		}
	}
	class AddNewLineCommand extends Command {
		is_enabled() {
			const session = this.context.session;
			const selection = session.selection;
			return this.context.editable && selection?.type === 'text' && session.inspect(selection.path).allow_newlines;
		}
		execute() {
			const session = this.context.session;
			const selection = session.selection;
			if (!selection || selection.type !== 'text') return;
			if (!session.inspect(selection.path).allow_newlines) return;
			const tr = session.tr;
			if (selection.anchor_offset !== selection.focus_offset) {
				tr.delete_selection();
			}
			if (tr.selection.type !== 'text') return;
			const collapsed_offset = tr.selection.anchor_offset;
			const content = tr.get(tr.selection.path);
			const text_before_caret = char_slice(content.content, 0, collapsed_offset);
			const line_start_index = text_before_caret.lastIndexOf('\n') + 1;
			const current_line_prefix = text_before_caret.slice(line_start_index);
			const indentation_match = current_line_prefix.match(/^[\t ]*/);
			const indentation = indentation_match ? indentation_match[0] : '';
			tr.insert_text(`\n${indentation}`);
			session.apply(tr);
		}
	}
	class BreakTextNodeCommand extends Command {
		is_enabled() {
			const session = this.context.session;
			const selection = session.selection;
			if (!this.context.editable || selection?.type !== 'text') return false;
			const owner_node = session.get(selection.path.slice(0, -1));
			const owner_node_schema = owner_node ? session.schema[owner_node.type] : null;
			if (!owner_node_schema || owner_node_schema.kind !== 'text') return false;
			return session.inspect(selection.path.slice(0, -2))?.type === 'node_array';
		}
		execute() {
			const tr = this.context.session.tr;
			if (break_text_node(tr)) {
				this.context.session.apply(tr);
			}
		}
	}
	class SelectAllCommand extends Command {
		is_enabled() {
			return Boolean(this.context.editable && this.context.session.selection);
		}
		execute() {
			const session = this.context.session;
			const selection = session.selection;
			if (!selection) {
				return;
			}
			if (selection.type === 'text') {
				const text_content = session.get(selection.path);
				const text_length = get_char_length(text_content.content);
				const is_all_text_selected = Math.min(selection.anchor_offset, selection.focus_offset) === 0 && Math.max(selection.anchor_offset, selection.focus_offset) === text_length;
				if (!is_all_text_selected) {
					session.selection = {
						type: 'text',
						path: selection.path,
						anchor_offset: 0,
						focus_offset: text_length
					};
				} else {
					const node_path = selection.path.slice(0, -1);
					if (node_path.length >= 2) {
						const is_inside_node_array = session.inspect(node_path.slice(0, -1))?.type === 'node_array';
						if (is_inside_node_array) {
							const node_index = node_path.at(-1);
							session.selection = {
								type: 'node',
								path: node_path.slice(0, -1),
								anchor_offset: node_index,
								focus_offset: node_index + 1
							};
						}
					}
				}
			} else if (selection.type === 'node') {
				const node_array_path = selection.path;
				const node_array = session.get(node_array_path);
				const is_entire_node_array_selected = Math.min(selection.anchor_offset, selection.focus_offset) === 0 && Math.max(selection.anchor_offset, selection.focus_offset) === node_array.nodes.length;
				if (!is_entire_node_array_selected) {
					session.selection = {
						type: 'node',
						path: node_array_path,
						anchor_offset: 0,
						focus_offset: node_array.nodes.length
					};
				} else {
					const parent_path = node_array_path.slice(0, -1);
					if (parent_path.length >= 2) {
						const is_parent_node_array = session.inspect(parent_path.slice(0, -1))?.type === 'node_array';
						if (is_parent_node_array) {
							const parent_node_index = parent_path.at(-1);
							session.selection = {
								type: 'node',
								path: parent_path.slice(0, -1),
								anchor_offset: parent_node_index,
								focus_offset: parent_node_index + 1
							};
						}
					}
				}
			} else if (selection.type === 'property') {
				const node_path = selection.path.slice(0, -1);
				if (node_path.length >= 2) {
					const is_inside_node_array = session.inspect(node_path.slice(0, -1))?.type === 'node_array';
					if (is_inside_node_array) {
						const node_index = node_path.at(-1);
						session.selection = {
							type: 'node',
							path: node_path.slice(0, -1),
							anchor_offset: node_index,
							focus_offset: node_index + 1
						};
					}
				}
			}
		}
	}
	class InsertDefaultNodeCommand extends Command {
		is_enabled() {
			const selection = this.context.session.selection;
			return this.context.editable && selection?.type === 'node' && selection.anchor_offset === selection.focus_offset;
		}
		execute() {
			const tr = this.context.session.tr;
			insert_default_node(tr);
			this.context.session.apply(tr);
		}
	}

	const MODIFIER_KEYS = ['meta', 'ctrl', 'alt', 'shift'];
	const MODIFIER_EVENT_KEYS = {
		meta: 'metaKey',
		ctrl: 'ctrlKey',
		alt: 'altKey',
		shift: 'shiftKey'
	};
	function define_keymap(keymap) {
		for (const [key_combo] of Object.entries(keymap)) {
			const alternatives = key_combo.split(',');
			for (const alternative of alternatives) {
				const parts = alternative.trim().toLowerCase().split('+');
				const non_modifiers = parts.filter((part) => !MODIFIER_KEYS.includes(part));
				if (non_modifiers.length !== 1) {
					throw new Error(`Invalid key combo: "${alternative}". Must have exactly one non-modifier key. Found: ${non_modifiers.length}`);
				}
			}
		}
		return keymap;
	}
	function matches_key_combo(key_combo, event, virtual_keyboard_active = false) {
		const alternatives = key_combo.split(',');
		return alternatives.some((alternative) => {
			const parts = alternative.trim().toLowerCase().split('+');
			const modifiers = parts.filter((part) => MODIFIER_KEYS.includes(part));
			const non_modifier = parts.find((part) => !MODIFIER_KEYS.includes(part));
			if (virtual_keyboard_active && modifiers.length > 0) {
				return false;
			}
			const modifiers_match = modifiers.every((mod) => event[MODIFIER_EVENT_KEYS[mod]]);
			const no_extra_modifiers = virtual_keyboard_active
				? true
				: MODIFIER_KEYS.every((mod) => {
					if (modifiers.includes(mod)) return true;
					return !event[MODIFIER_EVENT_KEYS[mod]];
				});
			const key_matches = event.key.toLowerCase() === non_modifier;
			return modifiers_match && no_extra_modifiers && key_matches;
		});
	}
	function handle_key_map(key_map, event) {
		const virtual_keyboard_active = is_virtual_keyboard_active();
		for (const [key_combo, commands] of Object.entries(key_map)) {
			if (matches_key_combo(key_combo, event, virtual_keyboard_active)) {
				const enabled_command = commands.find((cmd) => cmd.is_enabled());
				if (enabled_command) {
					event.preventDefault();
					const result = enabled_command.execute();
					if (result instanceof Promise) {
						result.catch((err) => {
							console.error('Command execution failed:', err);
						});
					}
					return true;
				}
			}
		}
		return false;
	}
	class KeyMapper {
		scope_stack;
		skip_onkeydown;
		constructor() {
			this.scope_stack = [];
			this.skip_onkeydown = false;
		}
		push_scope(keymap) {
			this.scope_stack.push(keymap);
		}
		pop_scope() {
			const keymap = this.scope_stack.pop();
			return keymap;
		}
		handle_keydown(event) {
			if (this.skip_onkeydown) return;
			for (let i = this.scope_stack.length - 1; i >= 0; i--) {
				if (handle_key_map(this.scope_stack[i], event)) {
					return;
				}
			}
		}
	}

	const INLINE_MARKS = ["strong", "emphasis", "inline_code", "highlight", "strikethrough", "link", "wikilink", "hashtag", "footnote"];
	const BLOCK_TYPES = ["paragraph", "heading", "list", "blockquote", "alert", "code_block", "thematic_break", "image", "table", "embed", "raw"];
	const QUOTE_TYPES = BLOCK_TYPES;
	const text = (allow_newlines, mark_types = INLINE_MARKS) => ({ type: "text", mark_types, allow_newlines });
	const schema = define_document_schema({
	  page: { kind: "document", properties: { body: { type: "node_array", node_types: BLOCK_TYPES, default_node_type: "paragraph" } } },
	  paragraph: { kind: "text", properties: { content: text(true) } },
	  heading: { kind: "text", properties: { content: text(false), level: { type: "integer", min: 1, max: 6, default: 2 } } },
	  list: {
	    kind: "block",
	    properties: {
	      items: { type: "node_array", node_types: ["list_item"], default_node_type: "list_item" },
	      ordered: { type: "boolean", default: false },
	      start: { type: "integer", default: 1 },
	      spread: { type: "boolean", default: false }
	    }
	  },
	  list_item: { kind: "text", properties: { content: text(true), indent: { type: "integer", min: 0, max: 8, default: 0 }, task: { type: "boolean", default: false }, checked: { type: "boolean", default: false } } },
	  blockquote: { kind: "block", properties: { body: { type: "node_array", node_types: QUOTE_TYPES, default_node_type: "paragraph" } } },
	  alert: {
	    kind: "block",
	    properties: {
	      variant: { type: "string", default: "note" },
	      title: text(false, []),
	      body: { type: "node_array", node_types: QUOTE_TYPES, default_node_type: "paragraph" }
	    }
	  },
	  code_block: { kind: "block", properties: { code: text(true, []), language: { type: "string", default: "" }, meta: { type: "string", default: "" } } },
	  thematic_break: { kind: "block", properties: {} },
	  image: {
	    kind: "block",
	    properties: { url: { type: "string", default: "" }, alt: { type: "string", default: "" }, caption: { type: "string", default: "" } }
	  },
	  table: {
	    kind: "block",
	    properties: {
	      cells: { type: "string_array", default: [] },
	      columns: { type: "integer", default: 1 },
	      align: { type: "string_array", default: [] }
	    }
	  },
	  embed: { kind: "block", properties: { value: { type: "string", default: "" } } },
	  raw: { kind: "block", properties: { markdown: { type: "string", default: "" } } },
	  strong: { kind: "mark", properties: {} },
	  emphasis: { kind: "mark", properties: {} },
	  inline_code: { kind: "mark", properties: {} },
	  highlight: { kind: "mark", properties: {} },
	  strikethrough: { kind: "mark", properties: {} },
	  link: { kind: "mark", properties: { href: { type: "string", default: "" } } },
	  wikilink: { kind: "mark", properties: { target: { type: "string", default: "" } } },
	  hashtag: { kind: "mark", properties: {} },
	  footnote: { kind: "mark", properties: { source: { type: "string", default: "" }, comment: { type: "string", default: "" } } }
	});
	function generateId(length = 16) {
	  const alphabet = "abcdefghijklmnopqrstuvwxyz";
	  const values = crypto.getRandomValues(new Uint8Array(length));
	  return [...values].map(value => alphabet[value % alphabet.length]).join("")
	}
	const emptyText = () => ({ content: "", marks: [], annotations: [] });
	const MARK_OF = { strong: "strong", emphasis: "emphasis", delete: "strikethrough", highlight: "highlight" };
	const MDAST_OF = { strong: "strong", emphasis: "emphasis", strikethrough: "delete", highlight: "highlight" };
	function inlineFrom(children, create) {
	  const parts = [];
	  for (const child of children) {
	    if (child.type === "text") {
	      parts.push({ value: child.value.replace(/[ \t]*\n[ \t]*/g, " ") });
	      continue
	    }
	    if (child.type === "break") {
	      parts.push({ value: "\n" });
	      continue
	    }
	    if (child.type === "inlineCode") {
	      parts.push({ value: child.value, mark: { type: "inline_code" } });
	      continue
	    }
	    if (child.type === "wikilink") {
	      parts.push({ value: child.label ?? child.target, mark: { type: "wikilink", target: child.target } });
	      continue
	    }
	    if (child.type === "hashtag") {
	      parts.push({ value: child.value, mark: { type: "hashtag" } });
	      continue
	    }
	    if (child.type === "footnoteReference") {
	      parts.push({ value: child.label ?? child.identifier, mark: { type: "footnote" } });
	      continue
	    }
	    if (child.type === "citation") {
	      parts.push({ value: citationText(child.source, child.comment), mark: { type: "footnote", source: child.source, comment: child.comment } });
	      continue
	    }
	    const flat = child.children?.every(grandchild => grandchild.type === "text");
	    if (!flat) return null
	    const value = child.children.map(grandchild => grandchild.value.replace(/\s*\n\s*/g, " ")).join("");
	    if (MARK_OF[child.type]) {
	      parts.push({ value, mark: { type: MARK_OF[child.type] } });
	      continue
	    }
	    if (child.type === "link" && !child.title) {
	      parts.push({ value, mark: { type: "link", href: child.url } });
	      continue
	    }
	    return null
	  }
	  return parts.reduce((result, part) => {
	    const start = result.content.length;
	    const content = result.content + part.value;
	    if (!part.mark || !part.value) return { ...result, content }
	    const node_id = create(part.mark);
	    return { ...result, content, marks: [...result.marks, { start_offset: start, end_offset: content.length, node_id }] }
	  }, emptyText())
	}
	function inlineToMdast(value, nodes) {
	  const content = value?.content ?? "";
	  const marks = [...(value?.marks ?? [])].sort((a, b) => a.start_offset - b.start_offset);
	  const textNodes = (string) => string.split("\n").flatMap((line, index) => [
	    ...(index ? [{ type: "break" }] : []),
	    ...(line ? [{ type: "text", value: line }] : [])
	  ]);
	  const { children, cursor } = marks.reduce((result, mark) => {
	    const node = nodes[mark.node_id];
	    if (!node || mark.start_offset < result.cursor) return result
	    const inner = content.slice(mark.start_offset, mark.end_offset);
	    const before = textNodes(content.slice(result.cursor, mark.start_offset));
	    const built = node.type === "inline_code" ? { type: "inlineCode", value: inner }
	      : node.type === "link" ? { type: "link", url: node.href || "", children: textNodes(inner) }
	      : node.type === "wikilink" ? { type: "html", value: wikilinkText(node.target, inner) }
	      : node.type === "hashtag" ? { type: "html", value: inner }
	      : node.type === "footnote" ? { type: "html", value: node.source ? `[^${node.source}${node.comment ? `|${node.comment}` : ""}]` : `[^${inner}]` }
	      : { type: MDAST_OF[node.type], children: textNodes(inner) };
	    return { cursor: mark.end_offset, children: [...result.children, ...before, built] }
	  }, { children: [], cursor: 0 });
	  return [...children, ...textNodes(content.slice(cursor))]
	}
	function citationText(source, comment) {
	  if (comment.trim()) return comment.trim()
	  if (/^https?:\/\//.test(source)) {
	    try {
	      return new URL(source).hostname.replace(/^www\./, "")
	    } catch {
	      return source
	    }
	  }
	  return source.split("/").at(-1).replace(/\.md$/, "") || source
	}
	function wikilinkText(target, label) {
	  const name = target.trim() || label.trim();
	  return label.trim() && label.trim() !== name ? `[[${name}|${label}]]` : `[[${name}]]`
	}
	const DIRECTIVE_PATH = /^(\/|\.\.?\/|~\/)\S*$/;
	const PREVIEW_URL = /^https?:\/\/\S+$/;
	function embedKind(value) {
	  const line = value.trim();
	  if (PREVIEW_URL.test(line)) return "preview"
	  if (!DIRECTIVE_PATH.test(line)) return null
	  const pathPart = line.split("?")[0];
	  return /\*$/.test(pathPart) ? "listing" : "card"
	}
	function tableMarkdown({ cells, columns, align }) {
	  const cell = (value) => (value ?? "").replace(/\n+/g, " ").replace(/(?<!\\)\|/g, "\\|").trim();
	  const rows = Array.from({ length: Math.ceil(cells.length / columns) }, (_, row) => cells.slice(row * columns, row * columns + columns).map(cell));
	  const line = (values) => `| ${values.map(value => value || " ").join(" | ")} |`.replace(/ {2,}\|/g, " |");
	  const rule = Array.from({ length: columns }, (_, index) => ({ left: ":--", center: ":-:", right: "--:" })[align[index]] ?? "---");
	  const [header = [], ...body] = rows;
	  return [line(header), `| ${rule.join(" | ")} |`, ...body.map(line)].join("\n")
	}
	const ALERT = /^\[!([A-Za-z][\w-]*)\][ \t]*([^\n]*)(?:\n|$)/;
	function blockFromMdast(block, markdown, nodes, hints = {}) {
	  const add = (node) => {
	    const id = generateId();
	    nodes[id] = { ...node, id };
	    return id
	  };
	  const raw = () => add({ type: "raw", markdown });
	  const attempt = (built) => {
	    const scratch = {};
	    const id = built(scratch);
	    if (!id) return raw()
	    Object.assign(nodes, scratch);
	    return id
	  };
	  return attempt(scratch => convert(block, scratch, { ...hints, markdown}))
	}
	function convert(block, nodes, hints) {
	  const add = (node) => {
	    const id = generateId();
	    nodes[id] = { ...node, id };
	    return id
	  };
	  const inline = (children) => inlineFrom(children, mark => add(mark));
	  if (block.type === "paragraph") {
	    const only = block.children.length === 1 ? block.children[0] : null;
	    const line = hints.markdown?.trim() ?? "";
	    const sole = only?.type === "text" || (only?.type === "link" && only.children?.[0]?.value === only.url);
	    if (sole && embedKind(line)) return add({ type: "embed", value: line })
	    if (hints.embed) return null
	    const [first, ...rest] = block.children;
	    const captionOnly = rest.every(child => child.type === "text");
	    if (first?.type === "image" && captionOnly && !first.title) {
	      const caption = rest.map(child => child.value).join("").trim();
	      return add({ type: "image", url: first.url, alt: first.alt ?? "", caption })
	    }
	    const content = inline(block.children);
	    return content && add({ type: "paragraph", content })
	  }
	  if (block.type === "heading") {
	    const content = inline(block.children);
	    return content && add({ type: "heading", level: block.depth, content })
	  }
	  if (block.type === "thematicBreak") return add({ type: "thematic_break" })
	  if (block.type === "table") {
	    const rows = block.children.map(row => row.children.map(cell => cell.markdown ?? ""));
	    const columns = Math.max(1, ...rows.map(row => row.length));
	    const cells = rows.flatMap(row => [...row, ...Array(columns - row.length).fill("")]);
	    const align = Array.from({ length: columns }, (_, index) => block.align?.[index] ?? "");
	    return add({ type: "table", cells, columns, align })
	  }
	  if (block.type === "code") {
	    if (!block.lang && block.meta) return null
	    return add({ type: "code_block", code: { ...emptyText(), content: block.value }, language: block.lang ?? "", meta: block.meta ?? "" })
	  }
	  if (block.type === "list") {
	    const items = listItems(block, 0, inline, add);
	    if (!items) return null
	    const spread = Boolean(block.spread || block.children.some(item => item.spread));
	    return add({ type: "list", ordered: Boolean(block.ordered), start: block.start ?? 1, spread, items: { nodes: items, marks: [], annotations: [] } })
	  }
	  if (block.type === "blockquote") {
	    const [first, ...rest] = block.children;
	    const firstText = first?.type === "paragraph" && first.children[0]?.type === "text" ? first.children[0].value : "";
	    const marker = firstText.match(ALERT);
	    if (marker) {
	      const remainder = [{ ...first.children[0], value: firstText.slice(marker[0].length) }, ...first.children.slice(1)]
	        .filter(child => child.type !== "text" || child.value);
	      const leading = remainder.length ? [{ type: "paragraph", children: remainder }] : [];
	      const body = [...leading, ...rest].map(child => convert(child, nodes, {}));
	      if (body.some(id => !id)) return null
	      return add({ type: "alert", variant: marker[1].toLowerCase(), title: { ...emptyText(), content: marker[2].trim() }, body: { nodes: body, marks: [], annotations: [] } })
	    }
	    const body = block.children.map(child => convert(child, nodes, {}));
	    if (body.some(id => !id)) return null
	    return add({ type: "blockquote", body: { nodes: body, marks: [], annotations: [] } })
	  }
	  return null
	}
	function listItems(list, indent, inline, add) {
	  const ids = [];
	  for (const item of list.children) {
	    const [paragraph, nested, ...extra] = item.children;
	    if (extra.length) return null
	    if (paragraph && paragraph.type !== "paragraph") return null
	    const content = paragraph ? inline(paragraph.children) : { content: "", marks: [], annotations: [] };
	    if (!content) return null
	    const task = item.checked === true || item.checked === false;
	    ids.push(add({ type: "list_item", content, indent, task, checked: item.checked === true }));
	    if (!nested) continue
	    if (nested.type !== "list" || Boolean(nested.ordered) !== Boolean(list.ordered)) return null
	    const children = listItems(nested, indent + 1, inline, add);
	    if (!children) return null
	    ids.push(...children);
	  }
	  return ids
	}
	function toMdast(id, nodes) {
	  const node = nodes[id];
	  if (!node) return null
	  const inline = (value) => inlineToMdast(value, nodes);
	  switch (node.type) {
	    case "paragraph": return { type: "paragraph", children: inline(node.content) }
	    case "heading": return { type: "heading", depth: node.level || 2, children: inline(node.content) }
	    case "thematic_break": return { type: "thematicBreak" }
	    case "code_block": return { type: "code", lang: node.language || null, meta: node.meta || null, value: node.code?.content ?? "" }
	    case "image": {
	      const caption = node.caption ? [{ type: "text", value: ` ${node.caption}` }] : [];
	      return { type: "paragraph", children: [{ type: "image", url: node.url, alt: node.alt || "" }, ...caption] }
	    }
	    case "raw": return { type: "html", value: node.markdown }
	    case "embed": return { type: "html", value: node.value }
	    case "table": return { type: "html", value: tableMarkdown(node) }
	    case "blockquote": return { type: "blockquote", children: node.body.nodes.map(child => toMdast(child, nodes)) }
	    case "alert": {
	      const line = `[!${(node.variant || "note").toUpperCase()}]${node.title?.content ? ` ${node.title.content}` : ""}`;
	      const [first, ...rest] = node.body.nodes.map(child => toMdast(child, nodes));
	      if (first?.type === "paragraph") return { type: "blockquote", children: [{ type: "paragraph", children: [{ type: "html", value: `${line}\n` }, ...first.children] }, ...rest] }
	      return { type: "blockquote", children: [{ type: "paragraph", children: [{ type: "html", value: line }] }, ...(first ? [first] : []), ...rest] }
	    }
	    case "list": return listToMdast(node, nodes)
	    default: return null
	  }
	}
	function listToMdast(list, nodes) {
	  const make = () => ({ type: "list", ordered: Boolean(list.ordered), start: list.ordered ? list.start ?? 1 : null, spread: Boolean(list.spread), children: [] });
	  const root = make();
	  const stack = [{ list: root, indent: 0 }];
	  for (const itemId of list.items.nodes) {
	    const item = nodes[itemId];
	    const indent = Math.min(item.indent ?? 0, stack.length);
	    while (stack.length > indent + 1) stack.pop();
	    const listItem = { type: "listItem", spread: Boolean(list.spread), checked: item.task ? Boolean(item.checked) : null, children: [{ type: "paragraph", children: inlineToMdast(item.content, nodes) }] };
	    if (indent === stack.length) {
	      const parentItem = stack.at(-1).list.children.at(-1);
	      const nested = make();
	      nested.start = null;
	      if (parentItem) {
	        parentItem.children.push(nested);
	        stack.push({ list: nested, indent });
	      }
	    }
	    stack.at(-1).list.children.push(listItem);
	  }
	  return root
	}
	function plainOf(id, nodes) {
	  const node = nodes[id];
	  if (!node) return ""
	  if (node.content) return node.content.content
	  if (node.type === "code_block") return node.code?.content ?? ""
	  if (node.type === "raw") return node.markdown
	  if (node.type === "embed") return node.value
	  if (node.type === "table") return node.cells.join(" ")
	  if (node.type === "image") return `${node.alt} ${node.caption}`
	  if (node.items) return node.items.nodes.map(child => plainOf(child, nodes)).join(" ")
	  if (node.body) return [node.title?.content ?? "", ...node.body.nodes.map(child => plainOf(child, nodes))].join(" ")
	  return ""
	}
	function buildDocument(blocks, hints = new Map()) {
	  const nodes = {};
	  const keys = new Map();
	  const body = blocks.map(block => {
	    const id = blockFromMdast(block.mdast, block.text, nodes, hints.get(block.key));
	    keys.set(id, block.key);
	    return id
	  });
	  const pageId = generateId();
	  nodes[pageId] = { id: pageId, type: "page", body: { nodes: body, marks: [], annotations: [] } };
	  return { doc: fill_document_defaults({ document_id: pageId, nodes }, schema), keys }
	}
	function blocksFromParsed(blocks) {
	  const { doc } = buildDocument(blocks.map((block, index) => ({ ...block, key: `t${index}` })));
	  const { [doc.document_id]: page, ...nodes } = doc.nodes;
	  return { nodes, ids: page.body.nodes }
	}
	function fingerprint(id, nodes) {
	  return JSON.stringify(toMdast(id, nodes))
	}

	function normalize(text) {
	  return (text ?? "").toLowerCase().replace(/[*_`#>\[\]()!~=|:-]+/g, " ").replace(/\s+/g, " ").trim()
	}
	function bigrams(text) {
	  const grams = new Map();
	  for (let index = 0; index < text.length - 1; index++) {
	    const gram = text.slice(index, index + 2);
	    grams.set(gram, (grams.get(gram) ?? 0) + 1);
	  }
	  return grams
	}
	function similarity(left, right) {
	  const a = normalize(left);
	  const b = normalize(right);
	  if (!a && !b) return 1
	  if (!a || !b) return 0
	  if (a === b) return 1
	  const gramsA = bigrams(a);
	  const gramsB = bigrams(b);
	  const shared = [...gramsA].reduce((sum, [gram, count]) => sum + Math.min(count, gramsB.get(gram) ?? 0), 0);
	  return (2 * shared) / Math.max(1, a.length - 1 + b.length - 1)
	}
	const TAGS = {
	  paragraph: ["P", "FIGURE", "PICTURE", "UL", "ARTICLE", "TABLE", "DIV", "IMG"],
	  heading: ["H1", "H2", "H3", "H4", "H5", "H6"],
	  list: ["UL", "OL"],
	  blockquote: ["BLOCKQUOTE"],
	  alert: ["ASIDE"],
	  code: ["PRE", "FIGURE"],
	  thematicBreak: ["HR"],
	  table: ["FIGURE", "TABLE"]
	};
	function renderedBlocks(content) {
	  if (!content) return []
	  return [...content.children].filter(element => {
	    if (element.matches("script, style, template, [data-vowel-client]")) return false
	    return !element.matches("section[aria-label=Footnotes]")
	  })
	}
	function align(items, elements) {
	  const rows = items.length;
	  const columns = elements.length;
	  const texts = elements.map(element => element.textContent ?? "");
	  const score = (i, j) => {
	    const compatible = (TAGS[items[i].type] ?? []).includes(elements[j].tagName);
	    return 0.05 + similarity(items[i].plain, texts[j]) + (compatible ? 0.3 : 0)
	  };
	  const best = Array.from({ length: rows + 1 }, () => new Float64Array(columns + 1));
	  for (let i = 1; i <= rows; i++) {
	    for (let j = 1; j <= columns; j++) {
	      best[i][j] = Math.max(best[i - 1][j], best[i][j - 1], best[i - 1][j - 1] + score(i - 1, j - 1));
	    }
	  }
	  const matched = new Array(rows).fill(null);
	  let i = rows;
	  let j = columns;
	  while (i > 0 && j > 0) {
	    if (best[i][j] === best[i - 1][j]) i--;
	    else if (best[i][j] === best[i][j - 1]) j--;
	    else {
	      matched[i - 1] = elements[j - 1];
	      i--;
	      j--;
	    }
	  }
	  return matched
	}
	function rendersAsEmbed(element) {
	  if (!element) return false
	  if (element.tagName !== "P") return !["H1", "H2", "H3", "H4", "H5", "H6"].includes(element.tagName)
	  return Boolean(element.querySelector("picture, article, img.icon:only-child"))
	}

	function blockAt(selection) {
	  if (!selection) return null
	  if (selection.type === "node") {
	    return { arrayPath: selection.path, index: Math.min(selection.anchor_offset, selection.focus_offset) }
	  }
	  const path = selection.path;
	  const ownerPath = selection.type === "text" ? path.slice(0, -1) : path.slice(0, -1);
	  const index = ownerPath.at(-1);
	  if (typeof index !== "number") return null
	  return { arrayPath: ownerPath.slice(0, -1), index }
	}
	function topIndex(selection) {
	  if (!selection || selection.path?.[1] !== "body") return null
	  if (selection.type === "node" && selection.path.length === 2) return Math.min(selection.anchor_offset, selection.focus_offset)
	  const index = selection.path[2];
	  return typeof index === "number" ? index : null
	}
	function replaceBlock(tr, arrayPath, index, nodes, ids) {
	  for (const node of Object.values(nodes)) tr.create(node);
	  const current = tr.get(arrayPath);
	  const next = [...current.nodes];
	  next.splice(index, 1, ...ids);
	  tr.set(arrayPath, { ...current, nodes: next });
	}
	function insertBlocks(tr, arrayPath, index, nodes, ids) {
	  for (const node of Object.values(nodes)) tr.create(node);
	  const current = tr.get(arrayPath);
	  const next = [...current.nodes];
	  next.splice(index + 1, 0, ...ids);
	  tr.set(arrayPath, { ...current, nodes: next });
	}
	function textPathIn(blockPath, node, lookup) {
	  if (!node) return null
	  if (node.content) return [...blockPath, "content"]
	  if (node.type === "code_block") return [...blockPath, "code"]
	  if (node.type === "list") return [...blockPath, "items", 0, "content"]
	  if (node.body?.nodes?.length) {
	    const first = lookup(node.body.nodes[0]);
	    return textPathIn([...blockPath, "body", 0], first, lookup)
	  }
	  return null
	}
	function caretAt(tr, path, offset = 0, blockPath) {
	  if (path) {
	    tr.set_selection({ type: "text", path, anchor_offset: offset, focus_offset: offset });
	    return
	  }
	  if (blockPath) {
	    const index = blockPath.at(-1);
	    tr.set_selection({ type: "node", path: blockPath.slice(0, -1), anchor_offset: index, focus_offset: index + 1 });
	  }
	}
	const BLOCK_KINDS = [
	  { id: "paragraph", label: "Paragraph", icon: "paragraph" },
	  { id: "heading2", label: "Heading 1", icon: "heading" },
	  { id: "heading3", label: "Heading 2", icon: "heading" },
	  { id: "heading4", label: "Heading 3", icon: "heading" },
	  { id: "bulleted", label: "Bulleted list", icon: "list" },
	  { id: "numbered", label: "Numbered list", icon: "list" },
	  { id: "todo", label: "To-do list", icon: "boolean" },
	  { id: "quote", label: "Blockquote", icon: "quote" },
	  { id: "note", label: "Alert", icon: "alert" },
	  { id: "code", label: "Code", icon: "code" },
	  { id: "divider", label: "Divider", icon: "divider" },
	  { id: "image", label: "Image", icon: "image" },
	  { id: "table", label: "Table", icon: "table" },
	  { id: "listing", label: "Page list", icon: "listing" },
	  { id: "page", label: "Page", icon: "filePlus" },
	  { id: "card", label: "Page preview", icon: "page" },
	  { id: "preview", label: "Link preview", icon: "link" }
	];
	function carriedText(node, nodes) {
	  if (node.content) return node.content
	  if (node.type === "code_block") return { ...emptyText(), content: node.code.content }
	  if (node.type === "list" && node.items.nodes.length) return nodes[node.items.nodes[0]].content
	  if (node.body?.nodes?.length) {
	    const first = nodes[node.body.nodes[0]];
	    if (first?.content) return first.content
	  }
	  return { ...emptyText(), content: ["raw", "embed", "table"].includes(node.type) ? "" : plainOf(node.id, nodes) }
	}
	function turnInto(session, place, kind, options = {}) {
	  const { arrayPath, index } = place;
	  const array = session.get(arrayPath);
	  const node = session.get([...arrayPath, index]);
	  if (!node) return
	  const nodes = session.doc.nodes;
	  const content = carriedText(node, nodes);
	  const created = {};
	  const add = (fields) => {
	    const id = generateId();
	    created[id] = { id, ...fields };
	    return id
	  };
	  const paragraph = () => add({ type: "paragraph", content });
	  const build = {
	    paragraph: () => [paragraph()],
	    heading2: () => [add({ type: "heading", level: 2, content })],
	    heading3: () => [add({ type: "heading", level: 3, content })],
	    heading4: () => [add({ type: "heading", level: 4, content })],
	    bulleted: () => node.type === "list" ? null : [add({ type: "list", ordered: false, items: { nodes: [add({ type: "list_item", content, indent: 0, task: false, checked: false })], marks: [], annotations: [] } })],
	    todo: () => node.type === "list" ? null : [add({ type: "list", ordered: false, items: { nodes: [add({ type: "list_item", content, indent: 0, task: true, checked: false })], marks: [], annotations: [] } })],
	    numbered: () => node.type === "list" ? null : [add({ type: "list", ordered: true, items: { nodes: [add({ type: "list_item", content, indent: 0, task: false, checked: false })], marks: [], annotations: [] } })],
	    quote: () => [add({ type: "blockquote", body: { nodes: [paragraph()], marks: [], annotations: [] } })],
	    note: () => [add({ type: "alert", variant: "note", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
	    tip: () => [add({ type: "alert", variant: "tip", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
	    warning: () => [add({ type: "alert", variant: "warning", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
	    code: () => [add({ type: "code_block", code: { ...emptyText(), content: content.content }, language: "", meta: "" })],
	    divider: () => [add({ type: "thematic_break" }), add({ type: "paragraph", content: emptyText() })],
	    image: () => [add({ type: "image", url: options.url ?? "", alt: options.alt ?? "", caption: "" })],
	    table: () => [add({ type: "table", columns: 2, cells: [content.content, "", "", ""], align: ["", ""] })],
	    listing: () => [add({ type: "embed", value: options.value ?? "./*" })],
	    board: () => [add({ type: "embed", value: options.value ?? "./*?view=kanban" })],
	    card: () => [add({ type: "embed", value: options.value ?? "" })],
	    preview: () => [add({ type: "embed", value: options.value ?? "" })],
	    markdown: () => [add({ type: "raw", markdown: options.markdown ?? content.content })]
	  };
	  if ((kind === "bulleted" || kind === "numbered") && node.type === "list") {
	    const tr = session.tr;
	    tr.set([...arrayPath, index, "ordered"], kind === "numbered");
	    session.apply(tr);
	    return
	  }
	  const ids = build[kind]?.();
	  if (!ids) return
	  const allowed = session.inspect(arrayPath)?.node_types ?? [];
	  if (!ids.every(id => allowed.includes(created[id].type))) return
	  const tr = session.tr;
	  replaceBlock(tr, arrayPath, index, created, ids);
	  const focusIndex = kind === "divider" ? index + 1 : index;
	  const focusId = ids[kind === "divider" ? 1 : 0];
	  const focusPath = textPathIn([...arrayPath, focusIndex], created[focusId], id => created[id] ?? nodes[id]);
	  const offset = focusPath && kind !== "divider" ? (created[focusId].content ?? content).content?.length ?? 0 : 0;
	  caretAt(tr, focusPath, offset, [...arrayPath, focusIndex]);
	  session.apply(tr);
	  return array
	}
	function copyNode(id, nodes, into) {
	  const node = nodes[id];
	  const newId = generateId();
	  const copy = { ...node, id: newId };
	  for (const [key, value] of Object.entries(node)) {
	    if (value && typeof value === "object" && Array.isArray(value.nodes)) {
	      copy[key] = { ...value, nodes: value.nodes.map(child => copyNode(child, nodes, into)) };
	    } else if (value && typeof value === "object" && Array.isArray(value.marks) && typeof value.content === "string") {
	      copy[key] = { ...value, marks: value.marks.map(mark => ({ ...mark, node_id: copyNode(mark.node_id, nodes, into) })) };
	    }
	  }
	  into[newId] = copy;
	  return newId
	}
	function duplicateBlock(session, { arrayPath, index }) {
	  const id = session.get(arrayPath).nodes[index];
	  const created = {};
	  const copy = copyNode(id, session.doc.nodes, created);
	  const tr = session.tr;
	  insertBlocks(tr, arrayPath, index, created, [copy]);
	  caretAt(tr, null, 0, [...arrayPath, index + 1]);
	  session.apply(tr);
	}
	function moveBlock(session, { arrayPath, index }, direction) {
	  const array = session.get(arrayPath);
	  const target = index + direction;
	  if (target < 0 || target >= array.nodes.length) return
	  const next = [...array.nodes];
	  const [id] = next.splice(index, 1);
	  next.splice(target, 0, id);
	  const tr = session.tr;
	  tr.set(arrayPath, { ...array, nodes: next });
	  const selection = session.selection;
	  const moved = selection?.type === "text" && selection.path[arrayPath.length] === index
	    ? { ...selection, path: [...arrayPath, target, ...selection.path.slice(arrayPath.length + 1)] }
	    : { type: "node", path: arrayPath, anchor_offset: target, focus_offset: target + 1 };
	  tr.set_selection(moved);
	  session.apply(tr);
	}
	function deleteBlock(session, { arrayPath, index }) {
	  const array = session.get(arrayPath);
	  const next = array.nodes.filter((_, position) => position !== index);
	  const tr = session.tr;
	  if (!next.length) {
	    const id = generateId();
	    tr.create({ id, type: "paragraph", content: emptyText() });
	    next.push(id);
	  }
	  tr.set(arrayPath, { ...array, nodes: next });
	  const focus = Math.min(index, next.length - 1);
	  const focusNode = tr.get([...arrayPath, focus]);
	  caretAt(tr, textPathIn([...arrayPath, focus], focusNode, id => tr.get(id)), 0, [...arrayPath, focus]);
	  session.apply(tr);
	}
	function insertParagraphAfter(session, { arrayPath, index }, text = "") {
	  const id = generateId();
	  const tr = session.tr;
	  insertBlocks(tr, arrayPath, index, { [id]: { id, type: "paragraph", content: { ...emptyText(), content: text } } }, [id]);
	  caretAt(tr, [...arrayPath, index + 1, "content"], text.length);
	  session.apply(tr);
	}
	function clearMarks(session) {
	  const tr = session.tr;
	  const marks = tr.selected_marks.filter(mark => (mark.node?.type ?? session.get(mark.node_id)?.type) !== "link");
	  if (!marks.length) return
	  const path = tr.selection.path;
	  const value = JSON.parse(JSON.stringify(tr.get(path)));
	  const removed = new Set(marks.map(({ index }) => index));
	  value.marks = value.marks.filter((_, index) => !removed.has(index));
	  tr.set(path, value);
	  tr._cascade_delete_unreferenced_nodes(marks.map(({ node_id }) => node_id));
	  session.apply(tr);
	}
	function tableFromRow(line) {
	  const match = line.trim().match(/^\|(.+)\|$/);
	  if (!match) return null
	  const headings = match[1].split("|").map(cell => cell.trim());
	  const id = generateId();
	  const node = { id, type: "table", columns: headings.length, cells: [...headings, ...headings.map(() => "")], align: headings.map(() => "") };
	  return { nodes: { [id]: node }, ids: [id] }
	}

	function Overlays($$anchor) {
		// Overlays component for custom UI only (link previews, image editors, etc.)
		// Node selection rendering is now handled by the library's NodeSelectionMarkers.
	}

	function Page($$anchor, $$props) {
		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, 'body']);

					NodeArrayProperty($$anchor, {
						tag: 'section',
						id: 'content',
						class: 'body-node-array',
						get path() {
							return get$1($0);
						}
					});
				}
			},
			$$slots: { default: true }
		});
	}

	function Paragraph($$anchor, $$props) {
		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},
			tag: 'p',
			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "content"]);

					TextProperty($$anchor, {
						tag: 'span',
						get path() {
							return get$1($0);
						},
						placeholder: 'Write, or press ⌘/ for blocks'
					});
				}
			},
			$$slots: { default: true }
		});
	}

	function Heading($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const tag = user_derived(() => `h${get$1(node).level || 2}`);

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			get tag() {
				return get$1(tag);
			},

			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "content"]);

					TextProperty($$anchor, {
						tag: 'span',
						get path() {
							return get$1($0);
						},
						placeholder: 'Heading'
					});
				}
			},
			$$slots: { default: true }
		});

		pop();
	}

	function List($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const tag = user_derived(() => get$1(node).ordered ? "ol" : "ul");
		const tasks = user_derived(() => get$1(node).items.nodes.some((id) => svedit.session.get(id)?.task));

		{
			let $0 = user_derived(() => get$1(tasks) ? "contains-task-list" : "");

			Node$1($$anchor, {
				get path() {
					return $$props.path;
				},

				get tag() {
					return get$1(tag);
				},

				get class() {
					return get$1($0);
				},

				children: ($$anchor, $$slotProps) => {
					{
						let $0 = user_derived(() => [...$$props.path, "items"]);

						NodeArrayProperty($$anchor, {
							class: 'vowel-list',
							get path() {
								return get$1($0);
							}
						});
					}
				},
				$$slots: { default: true }
			});
		}

		pop();
	}

	var root$w = from_html(`<input type="checkbox" contenteditable="false"/> `, 1);
	var root_1$k = from_html(`<!><!>`, 1);

	function ListItem($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const list = user_derived(() => svedit.session.get($$props.path.slice(0, -2)));
		const index = user_derived(() => $$props.path.at(-1));
		const indent = user_derived(() => get$1(node).indent ?? 0);

		// The item's number among the items at its depth since the last
		// shallower one, as nested <ol>s would count.
		const number = user_derived(() => {
			if (!get$1(list)?.ordered) return undefined;

			const items = get$1(list).items.nodes.slice(0, get$1(index)).map((id) => svedit.session.get(id));

			const count = items.reduceRight(
				(state, item) => {
					if (state.done) return state;
					if ((item.indent ?? 0) < get$1(indent)) return { ...state, done: true };

					return (item.indent ?? 0) === get$1(indent) ? { ...state, count: state.count + 1 } : state;
				},
				{ count: 0, done: false }
			).count;

			return (get$1(indent) === 0 ? get$1(list).start ?? 1 : 1) + count;
		});

		function toggle(event) {
			const tr = svedit.session.tr;

			tr.set([...$$props.path, "checked"], event.currentTarget.checked);
			svedit.session.apply(tr);
		}

		const markers = ["disc", "circle", "square"];
		const numbers = ["decimal", "lower-alpha", "lower-roman"];

		const style = user_derived(() => `margin-inline-start: ${get$1(indent) * 1.6}em; list-style-type: ${get$1(node).task
		? "none"
		: (get$1(list)?.ordered ? numbers : markers)[get$1(indent) % 3]};`);

		{
			let $0 = user_derived(() => get$1(node).task ? "task-list-item" : "");

			Node$1($$anchor, {
				get path() {
					return $$props.path;
				},
				tag: 'li',
				get class() {
					return get$1($0);
				},

				get style() {
					return get$1(style);
				},

				get value() {
					return get$1(number);
				},

				children: ($$anchor, $$slotProps) => {
					var fragment_1 = root_1$k();
					var node_1 = first_child(fragment_1);

					{
						var consequent = ($$anchor) => {
							var fragment_2 = root$w();
							var input = first_child(fragment_2);

							var text = sibling(input, 1, true);

							text.nodeValue = ' ';

							template_effect(() => {
								set_checked(input, get$1(node).checked);
								set_attribute(input, 'aria-label', get$1(node).checked ? "Done" : "Not done");
							});

							delegated('change', input, toggle);
							append($$anchor, fragment_2);
						};

						if_block(node_1, ($$render) => {
							if (get$1(node).task) $$render(consequent);
						});
					}

					var node_2 = sibling(node_1);

					{
						let $0 = user_derived(() => [...$$props.path, "content"]);
						let $1 = user_derived(() => get$1(node).task ? "To do" : "List");

						TextProperty(node_2, {
							tag: 'span',
							get path() {
								return get$1($0);
							},

							get placeholder() {
								return get$1($1);
							}
						});
					}

					append($$anchor, fragment_1);
				},
				$$slots: { default: true }
			});
		}

		pop();
	}

	delegate(['change']);

	function Blockquote($$anchor, $$props) {
		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},
			tag: 'blockquote',
			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "body"]);

					NodeArrayProperty($$anchor, {
						get path() {
							return get$1($0);
						}
					});
				}
			},
			$$slots: { default: true }
		});
	}

	const DEFAULT_COLUMN = "stage";
	function alertLabel(type) {
	  const spaced = type.replace(/[-_]+/g, " ");
	  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
	}

	const rendered = new SvelteMap();
	const ui = proxy({ dialog: null, toast: null, typing: false });
	function ask(dialog) {
		return new Promise((resolve) => {
			ui.dialog = {
				...dialog,
				resolve: (value) => {
					ui.dialog = null;
					resolve(value);
				}
			};
		});
	}
	function toast(message, tone = "info", action = null) {
		const id = Symbol();
		ui.toast = { id, message, tone, action };
		document.ariaNotify?.(action ? `${message} Actions available.` : message);
		const later = () => {
			if (ui.toast?.id !== id) return;
			if (document.activeElement?.closest(".vowel-toast")) return setTimeout(later, 2000);
			ui.toast = null;
		};
		setTimeout(later, tone === "error" || action ? 8000 : 3500);
	}
	const internalLinks = new SvelteMap();
	function collectInternalLinks(root) {
		if (!root) return;
		for (const link of root.querySelectorAll("a.wikilink[data-note][href]")) {
			const note = link.dataset.note.trim().toLowerCase();
			const section = link.dataset.section ? `#${link.dataset.section.trim().toLowerCase()}` : "";
			const href = link.getAttribute("href");
			internalLinks.set(`note:${note}${section}`, href);
			if (!internalLinks.has(`note:${note}`)) internalLinks.set(`note:${note}`, href.split("#")[0]);
		}
		for (const link of root.querySelectorAll("a.hashtag[href]")) internalLinks.set(`tag:${link.textContent.trim().toLowerCase()}`, link.getAttribute("href"));
	}
	function hrefOfNote(target) {
		const key = (target ?? "").trim().toLowerCase();
		return internalLinks.get(`note:${key}`) ?? internalLinks.get(`note:${key.split("#")[0]}`) ?? null;
	}
	function hrefOfTag(tag) {
		const name = (tag ?? "").replace(/^#/, "").toLowerCase();
		return internalLinks.get(`tag:#${name}`) ?? internalLinks.get(`tag:${name}`) ?? `/tags/${name}`;
	}

	var root$v = from_html(`<div role="toolbar" tabindex="-1" contenteditable="false"><!></div>`);

	function BlockBar($$anchor, $$props) {
		push($$props, true);

		// A block's options, in a bar anchored above it: an alert's type and
		// title, a link card's url, a code block's language, a listing's view.
		// It shows while the pointer is over the block, while focus is in it,
		// and while the caret or the selection is in it, so it can be reached
		// from the keyboard as well. A click outside the text closes it: the
		// selection stays in the block, but focus has gone. Its fields keep their keys to themselves:
		// the canvas never sees typing meant for an option.
		const svedit = getContext("svedit");

		const active = user_derived(() => {
			const selection = svedit.session.selection;

			if (!ui.typing || !selection?.path) return false;

			const inside = $$props.path.every((step, index) => selection.path[index] === step);

			if (inside && selection.path.length > $$props.path.length) return true;

			// A node selection of this block, from its array.
			const array = $$props.path.slice(0, -1);

			const own = selection.type === "node" && array.every((step, index) => selection.path[index] === step) && selection.path.length === array.length;

			return own && Math.min(selection.anchor_offset, selection.focus_offset) <= $$props.path.at(-1) && Math.max(selection.anchor_offset, selection.focus_offset) > $$props.path.at(-1);
		});

		/** @param {Event} event */
		const contain = (event) => event.stopPropagation();

		// What a field held when focus came to it, so Escape can put it back.
		const before = new WeakMap();

		/** @param {FocusEvent} event */
		function onfocusin(event) {
			if ("value" in event.target) before.set(event.target, event.target.value);
		}

		/**
		 * Escape from an option undoes what was typed in it and goes back to
		 * the text, where the caret was.
		 */
		function onkeydown(event) {
			event.stopPropagation();

			if (event.key !== "Escape") return;

			event.preventDefault();

			if (before.has(event.target)) event.target.value = before.get(event.target);

			event.currentTarget.closest(".svedit-canvas")?.focus();

			const session = svedit.session;

			if (!session.selection) return;

			const tr = session.tr;

			tr.set_selection(session.selection);
			session.apply(tr);
		}

		var div = root$v();
		let classes;
		var node = child(div);

		snippet(node, () => $$props.children);

		template_effect(
			($0) => {
				classes = set_class(div, 1, 'vowel-block-bar vowel-surface', null, classes, { active: get$1(active) });
				set_style(div, `position-anchor: --${$0 ?? ''}`);
				set_attribute(div, 'aria-label', $$props.label);
			},
			[() => $$props.path.join('__')]
		);

		delegated('keydown', div, onkeydown);
		delegated('focusin', div, onfocusin);
		delegated('keyup', div, contain);
		delegated('beforeinput', div, contain);
		delegated('input', div, contain);
		event('paste', div, contain);
		delegated('mousedown', div, contain);
		append($$anchor, div);
		pop();
	}

	delegate([
		'keydown',
		'focusin',
		'keyup',
		'beforeinput',
		'input',
		'mousedown'
	]);

	var root$u = from_html(`<option></option>`);
	var root_1$j = from_html(`<label>Type <input class="vowel-field" type="text" size="9"/></label> <label>Title <input class="vowel-field" type="text" size="18"/></label> <datalist></datalist>`, 1);
	var root_2$h = from_html(`<!> <h2 contenteditable="false"> </h2> <!>`, 1);

	function Alert($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const variant = user_derived(() => get$1(node).variant || "note");

		// GFM's five and the two the default theme colors; any word is a type.
		const TYPES = [
			"note",
			"tip",
			"important",
			"warning",
			"caution",
			"success",
			"danger"
		];

		function set(key, value) {
			const tr = svedit.session.tr;

			tr.set([...$$props.path, key], value);
			svedit.session.apply(tr);
		}

		function setVariant(event) {
			const value = event.currentTarget.value.trim().toLowerCase().replace(/[^\w-]/g, "");

			if (value && (/^[a-z]/).test(value) && value !== get$1(variant)) set("variant", value); else event.currentTarget.value = get$1(variant);
		}

		function setTitle(event) {
			const value = event.currentTarget.value.replace(/\s+/g, " ").trim();

			if (value !== get$1(node).title.content) set("title", { ...get$1(node).title, content: value, marks: [] });
		}

		/** Enter in an option is done with it. */
		function commit(event) {
			if (event.key !== "Enter" || event.isComposing) return;

			event.preventDefault();
			event.currentTarget.blur();
		}

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},
			tag: 'aside',
			get class() {
				return `alert ${get$1(variant) ?? ''}`;
			},

			children: ($$anchor, $$slotProps) => {
				var fragment_1 = root_2$h();
				var node_1 = first_child(fragment_1);

				BlockBar(node_1, {
					get path() {
						return $$props.path;
					},
					label: 'Alert',
					children: ($$anchor, $$slotProps) => {
						var fragment_2 = root_1$j();
						var label = first_child(fragment_2);
						var input = sibling(child(label));

						var label_1 = sibling(label, 2);
						var input_1 = sibling(child(label_1));

						var datalist = sibling(label_1, 2);

						each(datalist, 21, () => TYPES, index, ($$anchor, type) => {
							var option = root$u();
							var option_value = {};

							template_effect(() => {
								if (option_value !== (option_value = get$1(type))) {
									option.value = (option.__value = option_value) ?? '';
								}
							});

							append($$anchor, option);
						});

						template_effect(
							($0) => {
								set_attribute(input, 'list', `vowel-alert-types-${get$1(node).id ?? ''}`);
								set_value(input, get$1(variant));
								set_value(input_1, get$1(node).title.content);
								set_attribute(input_1, 'placeholder', $0);
								set_attribute(datalist, 'id', `vowel-alert-types-${get$1(node).id ?? ''}`);
							},
							[() => alertLabel(get$1(variant))]
						);

						delegated('change', input, setVariant);
						delegated('keydown', input, commit);
						delegated('change', input_1, setTitle);
						delegated('keydown', input_1, commit);
						append($$anchor, fragment_2);
					},
					$$slots: { default: true }
				});

				var h2 = sibling(node_1, 2);
				var text = only_child(h2, true);
				var node_2 = sibling(h2, 2);

				{
					let $0 = user_derived(() => [...$$props.path, "body"]);

					NodeArrayProperty(node_2, {
						get path() {
							return get$1($0);
						}
					});
				}

				template_effect(($0) => set_text(text, $0), [
					() => get$1(node).title.content || alertLabel(get$1(variant))
				]);

				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});

		pop();
	}

	delegate(['change', 'keydown']);

	function forwardRef(render) {
	  return { render }
	}
	function createElement(tag, props, ...children) {
	  return { tag, props: props ?? {}, children }
	}
	function jsx(tag, { children, ...props } = {}) {
	  return { tag, props, children: children ?? [] }
	}

	function _objectWithoutPropertiesLoose(source, excluded) {
	  if (source == null) return {};
	  var target = {};
	  var sourceKeys = Object.keys(source);
	  var key, i;
	  for (i = 0; i < sourceKeys.length; i++) {
	    key = sourceKeys[i];
	    if (excluded.indexOf(key) >= 0) continue;
	    target[key] = source[key];
	  }
	  return target;
	}
	var _excluded$1 = ["color"];
	var ActivityLogIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M0 1.5C0 1.22386 0.223858 1 0.5 1H2.5C2.77614 1 3 1.22386 3 1.5C3 1.77614 2.77614 2 2.5 2H0.5C0.223858 2 0 1.77614 0 1.5ZM4 1.5C4 1.22386 4.22386 1 4.5 1H14.5C14.7761 1 15 1.22386 15 1.5C15 1.77614 14.7761 2 14.5 2H4.5C4.22386 2 4 1.77614 4 1.5ZM4 4.5C4 4.22386 4.22386 4 4.5 4H11.5C11.7761 4 12 4.22386 12 4.5C12 4.77614 11.7761 5 11.5 5H4.5C4.22386 5 4 4.77614 4 4.5ZM0 7.5C0 7.22386 0.223858 7 0.5 7H2.5C2.77614 7 3 7.22386 3 7.5C3 7.77614 2.77614 8 2.5 8H0.5C0.223858 8 0 7.77614 0 7.5ZM4 7.5C4 7.22386 4.22386 7 4.5 7H14.5C14.7761 7 15 7.22386 15 7.5C15 7.77614 14.7761 8 14.5 8H4.5C4.22386 8 4 7.77614 4 7.5ZM4 10.5C4 10.2239 4.22386 10 4.5 10H11.5C11.7761 10 12 10.2239 12 10.5C12 10.7761 11.7761 11 11.5 11H4.5C4.22386 11 4 10.7761 4 10.5ZM0 13.5C0 13.2239 0.223858 13 0.5 13H2.5C2.77614 13 3 13.2239 3 13.5C3 13.7761 2.77614 14 2.5 14H0.5C0.223858 14 0 13.7761 0 13.5ZM4 13.5C4 13.2239 4.22386 13 4.5 13H14.5C14.7761 13 15 13.2239 15 13.5C15 13.7761 14.7761 14 14.5 14H4.5C4.22386 14 4 13.7761 4 13.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$I = ["color"];
	var CalendarIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$I);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1ZM10 3V3.5C10 3.77614 10.2239 4 10.5 4C10.7761 4 11 3.77614 11 3.5V3H12.5C12.7761 3 13 3.22386 13 3.5V5H2V3.5C2 3.22386 2.22386 3 2.5 3H4V3.5C4 3.77614 4.22386 4 4.5 4C4.77614 4 5 3.77614 5 3.5V3H10ZM2 6V12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V6H2ZM7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5ZM9.5 7C9.22386 7 9 7.22386 9 7.5C9 7.77614 9.22386 8 9.5 8C9.77614 8 10 7.77614 10 7.5C10 7.22386 9.77614 7 9.5 7ZM11 7.5C11 7.22386 11.2239 7 11.5 7C11.7761 7 12 7.22386 12 7.5C12 7.77614 11.7761 8 11.5 8C11.2239 8 11 7.77614 11 7.5ZM11.5 9C11.2239 9 11 9.22386 11 9.5C11 9.77614 11.2239 10 11.5 10C11.7761 10 12 9.77614 12 9.5C12 9.22386 11.7761 9 11.5 9ZM9 9.5C9 9.22386 9.22386 9 9.5 9C9.77614 9 10 9.22386 10 9.5C10 9.77614 9.77614 10 9.5 10C9.22386 10 9 9.77614 9 9.5ZM7.5 9C7.22386 9 7 9.22386 7 9.5C7 9.77614 7.22386 10 7.5 10C7.77614 10 8 9.77614 8 9.5C8 9.22386 7.77614 9 7.5 9ZM5 9.5C5 9.22386 5.22386 9 5.5 9C5.77614 9 6 9.22386 6 9.5C6 9.77614 5.77614 10 5.5 10C5.22386 10 5 9.77614 5 9.5ZM3.5 9C3.22386 9 3 9.22386 3 9.5C3 9.77614 3.22386 10 3.5 10C3.77614 10 4 9.77614 4 9.5C4 9.22386 3.77614 9 3.5 9ZM3 11.5C3 11.2239 3.22386 11 3.5 11C3.77614 11 4 11.2239 4 11.5C4 11.7761 3.77614 12 3.5 12C3.22386 12 3 11.7761 3 11.5ZM5.5 11C5.22386 11 5 11.2239 5 11.5C5 11.7761 5.22386 12 5.5 12C5.77614 12 6 11.7761 6 11.5C6 11.2239 5.77614 11 5.5 11ZM7 11.5C7 11.2239 7.22386 11 7.5 11C7.77614 11 8 11.2239 8 11.5C8 11.7761 7.77614 12 7.5 12C7.22386 12 7 11.7761 7 11.5ZM9.5 11C9.22386 11 9 11.2239 9 11.5C9 11.7761 9.22386 12 9.5 12C9.77614 12 10 11.7761 10 11.5C10 11.2239 9.77614 11 9.5 11Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$K = ["color"];
	var CardStackIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$K);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M2 3.5C2 3.22386 2.22386 3 2.5 3H12.5C12.7761 3 13 3.22386 13 3.5V9.5C13 9.77614 12.7761 10 12.5 10H2.5C2.22386 10 2 9.77614 2 9.5V3.5ZM2 10.9146C1.4174 10.7087 1 10.1531 1 9.5V3.5C1 2.67157 1.67157 2 2.5 2H12.5C13.3284 2 14 2.67157 14 3.5V9.5C14 10.1531 13.5826 10.7087 13 10.9146V11.5C13 12.3284 12.3284 13 11.5 13H3.5C2.67157 13 2 12.3284 2 11.5V10.9146ZM12 11V11.5C12 11.7761 11.7761 12 11.5 12H3.5C3.22386 12 3 11.7761 3 11.5V11H12Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$T = ["color"];
	var CheckIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$T);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M11.4669 3.72684C11.7558 3.91574 11.8369 4.30308 11.648 4.59198L7.39799 11.092C7.29783 11.2452 7.13556 11.3467 6.95402 11.3699C6.77247 11.3931 6.58989 11.3355 6.45446 11.2124L3.70446 8.71241C3.44905 8.48022 3.43023 8.08494 3.66242 7.82953C3.89461 7.57412 4.28989 7.55529 4.5453 7.78749L6.75292 9.79441L10.6018 3.90792C10.7907 3.61902 11.178 3.53795 11.4669 3.72684Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$U = ["color"];
	var CheckCircledIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$U);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M7.49991 0.877045C3.84222 0.877045 0.877075 3.84219 0.877075 7.49988C0.877075 11.1575 3.84222 14.1227 7.49991 14.1227C11.1576 14.1227 14.1227 11.1575 14.1227 7.49988C14.1227 3.84219 11.1576 0.877045 7.49991 0.877045ZM1.82708 7.49988C1.82708 4.36686 4.36689 1.82704 7.49991 1.82704C10.6329 1.82704 13.1727 4.36686 13.1727 7.49988C13.1727 10.6329 10.6329 13.1727 7.49991 13.1727C4.36689 13.1727 1.82708 10.6329 1.82708 7.49988ZM10.1589 5.53774C10.3178 5.31191 10.2636 5.00001 10.0378 4.84109C9.81194 4.68217 9.50004 4.73642 9.34112 4.96225L6.51977 8.97154L5.35681 7.78706C5.16334 7.59002 4.84677 7.58711 4.64973 7.78058C4.45268 7.97404 4.44978 8.29061 4.64325 8.48765L6.22658 10.1003C6.33054 10.2062 6.47617 10.2604 6.62407 10.2483C6.77197 10.2363 6.90686 10.1591 6.99226 10.0377L10.1589 5.53774Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$V = ["color"];
	var CheckboxIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$V);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3 3H12V12H3L3 3ZM2 3C2 2.44771 2.44772 2 3 2H12C12.5523 2 13 2.44772 13 3V12C13 12.5523 12.5523 13 12 13H3C2.44771 13 2 12.5523 2 12V3ZM10.3498 5.51105C10.506 5.28337 10.4481 4.97212 10.2204 4.81587C9.99275 4.65961 9.6815 4.71751 9.52525 4.94519L6.64048 9.14857L5.19733 7.40889C5.02102 7.19635 4.7058 7.16699 4.49327 7.34329C4.28073 7.5196 4.25137 7.83482 4.42767 8.04735L6.2934 10.2964C6.39348 10.4171 6.54437 10.4838 6.70097 10.4767C6.85757 10.4695 7.00177 10.3894 7.09047 10.2601L10.3498 5.51105Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$W = ["color"];
	var ChevronDownIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$W);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.13523 6.15803C3.3241 5.95657 3.64052 5.94637 3.84197 6.13523L7.5 9.56464L11.158 6.13523C11.3595 5.94637 11.6759 5.95657 11.8648 6.15803C12.0536 6.35949 12.0434 6.67591 11.842 6.86477L7.84197 10.6148C7.64964 10.7951 7.35036 10.7951 7.15803 10.6148L3.15803 6.86477C2.95657 6.67591 2.94637 6.35949 3.13523 6.15803Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$Y = ["color"];
	var ChevronRightIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$Y);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M6.1584 3.13508C6.35985 2.94621 6.67627 2.95642 6.86514 3.15788L10.6151 7.15788C10.7954 7.3502 10.7954 7.64949 10.6151 7.84182L6.86514 11.8418C6.67627 12.0433 6.35985 12.0535 6.1584 11.8646C5.95694 11.6757 5.94673 11.3593 6.1356 11.1579L9.565 7.49985L6.1356 3.84182C5.94673 3.64036 5.95694 3.32394 6.1584 3.13508Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$13 = ["color"];
	var CodeIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$13);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M9.96424 2.68571C10.0668 2.42931 9.94209 2.13833 9.6857 2.03577C9.4293 1.93322 9.13832 2.05792 9.03576 2.31432L5.03576 12.3143C4.9332 12.5707 5.05791 12.8617 5.3143 12.9642C5.5707 13.0668 5.86168 12.9421 5.96424 12.6857L9.96424 2.68571ZM3.85355 5.14646C4.04882 5.34172 4.04882 5.6583 3.85355 5.85356L2.20711 7.50001L3.85355 9.14646C4.04882 9.34172 4.04882 9.6583 3.85355 9.85356C3.65829 10.0488 3.34171 10.0488 3.14645 9.85356L1.14645 7.85356C0.951184 7.6583 0.951184 7.34172 1.14645 7.14646L3.14645 5.14646C3.34171 4.9512 3.65829 4.9512 3.85355 5.14646ZM11.1464 5.14646C11.3417 4.9512 11.6583 4.9512 11.8536 5.14646L13.8536 7.14646C14.0488 7.34172 14.0488 7.6583 13.8536 7.85356L11.8536 9.85356C11.6583 10.0488 11.3417 10.0488 11.1464 9.85356C10.9512 9.6583 10.9512 9.34172 11.1464 9.14646L12.7929 7.50001L11.1464 5.85356C10.9512 5.6583 10.9512 5.34172 11.1464 5.14646Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$15 = ["color"];
	var ColorWheelIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$15);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M0.877075 7.49985C0.877075 3.84216 3.84222 0.877014 7.49991 0.877014C11.1576 0.877014 14.1227 3.84216 14.1227 7.49985C14.1227 11.1575 11.1576 14.1227 7.49991 14.1227C3.84222 14.1227 0.877075 11.1575 0.877075 7.49985ZM3.78135 3.21565C4.68298 2.43239 5.83429 1.92904 7.09998 1.84089V6.53429L3.78135 3.21565ZM3.21567 3.78134C2.43242 4.68298 1.92909 5.83428 1.84095 7.09997H6.5343L3.21567 3.78134ZM6.5343 7.89997H1.84097C1.92916 9.16562 2.43253 10.3169 3.21579 11.2185L6.5343 7.89997ZM3.78149 11.7842C4.6831 12.5673 5.83435 13.0707 7.09998 13.1588V8.46566L3.78149 11.7842ZM7.89998 8.46566V13.1588C9.16559 13.0706 10.3168 12.5673 11.2184 11.7841L7.89998 8.46566ZM11.7841 11.2184C12.5673 10.3168 13.0707 9.16558 13.1588 7.89997H8.46567L11.7841 11.2184ZM8.46567 7.09997H13.1589C13.0707 5.83432 12.5674 4.68305 11.7842 3.78143L8.46567 7.09997ZM11.2185 3.21573C10.3169 2.43246 9.16565 1.92909 7.89998 1.8409V6.53429L11.2185 3.21573Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1h = ["color"];
	var CopyIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1h);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M1 9.50006C1 10.3285 1.67157 11.0001 2.5 11.0001H4L4 10.0001H2.5C2.22386 10.0001 2 9.7762 2 9.50006L2 2.50006C2 2.22392 2.22386 2.00006 2.5 2.00006L9.5 2.00006C9.77614 2.00006 10 2.22392 10 2.50006V4.00002H5.5C4.67158 4.00002 4 4.67159 4 5.50002V12.5C4 13.3284 4.67158 14 5.5 14H12.5C13.3284 14 14 13.3284 14 12.5V5.50002C14 4.67159 13.3284 4.00002 12.5 4.00002H11V2.50006C11 1.67163 10.3284 1.00006 9.5 1.00006H2.5C1.67157 1.00006 1 1.67163 1 2.50006V9.50006ZM5 5.50002C5 5.22388 5.22386 5.00002 5.5 5.00002H12.5C12.7761 5.00002 13 5.22388 13 5.50002V12.5C13 12.7762 12.7761 13 12.5 13H5.5C5.22386 13 5 12.7762 5 12.5V5.50002Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1r = ["color"];
	var Cross2Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1r);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1A = ["color"];
	var DashboardIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1A);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M2.8 1L2.74967 0.99997C2.52122 0.999752 2.32429 0.999564 2.14983 1.04145C1.60136 1.17312 1.17312 1.60136 1.04145 2.14983C0.999564 2.32429 0.999752 2.52122 0.99997 2.74967L1 2.8V5.2L0.99997 5.25033C0.999752 5.47878 0.999564 5.67572 1.04145 5.85017C1.17312 6.39864 1.60136 6.82688 2.14983 6.95856C2.32429 7.00044 2.52122 7.00025 2.74967 7.00003L2.8 7H5.2L5.25033 7.00003C5.47878 7.00025 5.67572 7.00044 5.85017 6.95856C6.39864 6.82688 6.82688 6.39864 6.95856 5.85017C7.00044 5.67572 7.00025 5.47878 7.00003 5.25033L7 5.2V2.8L7.00003 2.74967C7.00025 2.52122 7.00044 2.32429 6.95856 2.14983C6.82688 1.60136 6.39864 1.17312 5.85017 1.04145C5.67572 0.999564 5.47878 0.999752 5.25033 0.99997L5.2 1H2.8ZM2.38328 2.01382C2.42632 2.00348 2.49222 2 2.8 2H5.2C5.50779 2 5.57369 2.00348 5.61672 2.01382C5.79955 2.05771 5.94229 2.20045 5.98619 2.38328C5.99652 2.42632 6 2.49222 6 2.8V5.2C6 5.50779 5.99652 5.57369 5.98619 5.61672C5.94229 5.79955 5.79955 5.94229 5.61672 5.98619C5.57369 5.99652 5.50779 6 5.2 6H2.8C2.49222 6 2.42632 5.99652 2.38328 5.98619C2.20045 5.94229 2.05771 5.79955 2.01382 5.61672C2.00348 5.57369 2 5.50779 2 5.2V2.8C2 2.49222 2.00348 2.42632 2.01382 2.38328C2.05771 2.20045 2.20045 2.05771 2.38328 2.01382ZM9.8 1L9.74967 0.99997C9.52122 0.999752 9.32429 0.999564 9.14983 1.04145C8.60136 1.17312 8.17312 1.60136 8.04145 2.14983C7.99956 2.32429 7.99975 2.52122 7.99997 2.74967L8 2.8V5.2L7.99997 5.25033C7.99975 5.47878 7.99956 5.67572 8.04145 5.85017C8.17312 6.39864 8.60136 6.82688 9.14983 6.95856C9.32429 7.00044 9.52122 7.00025 9.74967 7.00003L9.8 7H12.2L12.2503 7.00003C12.4788 7.00025 12.6757 7.00044 12.8502 6.95856C13.3986 6.82688 13.8269 6.39864 13.9586 5.85017C14.0004 5.67572 14.0003 5.47878 14 5.25033L14 5.2V2.8L14 2.74967C14.0003 2.52122 14.0004 2.32429 13.9586 2.14983C13.8269 1.60136 13.3986 1.17312 12.8502 1.04145C12.6757 0.999564 12.4788 0.999752 12.2503 0.99997L12.2 1H9.8ZM9.38328 2.01382C9.42632 2.00348 9.49222 2 9.8 2H12.2C12.5078 2 12.5737 2.00348 12.6167 2.01382C12.7995 2.05771 12.9423 2.20045 12.9862 2.38328C12.9965 2.42632 13 2.49222 13 2.8V5.2C13 5.50779 12.9965 5.57369 12.9862 5.61672C12.9423 5.79955 12.7995 5.94229 12.6167 5.98619C12.5737 5.99652 12.5078 6 12.2 6H9.8C9.49222 6 9.42632 5.99652 9.38328 5.98619C9.20045 5.94229 9.05771 5.79955 9.01382 5.61672C9.00348 5.57369 9 5.50779 9 5.2V2.8C9 2.49222 9.00348 2.42632 9.01382 2.38328C9.05771 2.20045 9.20045 2.05771 9.38328 2.01382ZM2.74967 7.99997L2.8 8H5.2L5.25033 7.99997C5.47878 7.99975 5.67572 7.99956 5.85017 8.04145C6.39864 8.17312 6.82688 8.60136 6.95856 9.14983C7.00044 9.32429 7.00025 9.52122 7.00003 9.74967L7 9.8V12.2L7.00003 12.2503C7.00025 12.4788 7.00044 12.6757 6.95856 12.8502C6.82688 13.3986 6.39864 13.8269 5.85017 13.9586C5.67572 14.0004 5.47878 14.0003 5.25033 14L5.2 14H2.8L2.74967 14C2.52122 14.0003 2.32429 14.0004 2.14983 13.9586C1.60136 13.8269 1.17312 13.3986 1.04145 12.8502C0.999564 12.6757 0.999752 12.4788 0.99997 12.2503L1 12.2V9.8L0.99997 9.74967C0.999752 9.52122 0.999564 9.32429 1.04145 9.14983C1.17312 8.60136 1.60136 8.17312 2.14983 8.04145C2.32429 7.99956 2.52122 7.99975 2.74967 7.99997ZM2.8 9C2.49222 9 2.42632 9.00348 2.38328 9.01382C2.20045 9.05771 2.05771 9.20045 2.01382 9.38328C2.00348 9.42632 2 9.49222 2 9.8V12.2C2 12.5078 2.00348 12.5737 2.01382 12.6167C2.05771 12.7995 2.20045 12.9423 2.38328 12.9862C2.42632 12.9965 2.49222 13 2.8 13H5.2C5.50779 13 5.57369 12.9965 5.61672 12.9862C5.79955 12.9423 5.94229 12.7995 5.98619 12.6167C5.99652 12.5737 6 12.5078 6 12.2V9.8C6 9.49222 5.99652 9.42632 5.98619 9.38328C5.94229 9.20045 5.79955 9.05771 5.61672 9.01382C5.57369 9.00348 5.50779 9 5.2 9H2.8ZM9.8 8L9.74967 7.99997C9.52122 7.99975 9.32429 7.99956 9.14983 8.04145C8.60136 8.17312 8.17312 8.60136 8.04145 9.14983C7.99956 9.32429 7.99975 9.52122 7.99997 9.74967L8 9.8V12.2L7.99997 12.2503C7.99975 12.4788 7.99956 12.6757 8.04145 12.8502C8.17312 13.3986 8.60136 13.8269 9.14983 13.9586C9.32429 14.0004 9.52122 14.0003 9.74967 14L9.8 14H12.2L12.2503 14C12.4788 14.0003 12.6757 14.0004 12.8502 13.9586C13.3986 13.8269 13.8269 13.3986 13.9586 12.8502C14.0004 12.6757 14.0003 12.4788 14 12.2503L14 12.2V9.8L14 9.74967C14.0003 9.52122 14.0004 9.32429 13.9586 9.14983C13.8269 8.60136 13.3986 8.17312 12.8502 8.04145C12.6757 7.99956 12.4788 7.99975 12.2503 7.99997L12.2 8H9.8ZM9.38328 9.01382C9.42632 9.00348 9.49222 9 9.8 9H12.2C12.5078 9 12.5737 9.00348 12.6167 9.01382C12.7995 9.05771 12.9423 9.20045 12.9862 9.38328C12.9965 9.42632 13 9.49222 13 9.8V12.2C13 12.5078 12.9965 12.5737 12.9862 12.6167C12.9423 12.7995 12.7995 12.9423 12.6167 12.9862C12.5737 12.9965 12.5078 13 12.2 13H9.8C9.49222 13 9.42632 12.9965 9.38328 12.9862C9.20045 12.9423 9.05771 12.7995 9.01382 12.6167C9.00348 12.5737 9 12.5078 9 12.2V9.8C9 9.49222 9.00348 9.42632 9.01382 9.38328C9.05771 9.20045 9.20045 9.05771 9.38328 9.01382Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1F = ["color"];
	var DividerHorizontalIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1F);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M2 7.5C2 7.22386 2.22386 7 2.5 7H12.5C12.7761 7 13 7.22386 13 7.5C13 7.77614 12.7761 8 12.5 8H2.5C2.22386 8 2 7.77614 2 7.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1J = ["color"];
	var DotsHorizontalIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1J);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.625 7.5C3.625 8.12132 3.12132 8.625 2.5 8.625C1.87868 8.625 1.375 8.12132 1.375 7.5C1.375 6.87868 1.87868 6.375 2.5 6.375C3.12132 6.375 3.625 6.87868 3.625 7.5ZM8.625 7.5C8.625 8.12132 8.12132 8.625 7.5 8.625C6.87868 8.625 6.375 8.12132 6.375 7.5C6.375 6.87868 6.87868 6.375 7.5 6.375C8.12132 6.375 8.625 6.87868 8.625 7.5ZM12.5 8.625C13.1213 8.625 13.625 8.12132 13.625 7.5C13.625 6.87868 13.1213 6.375 12.5 6.375C11.8787 6.375 11.375 6.87868 11.375 7.5C11.375 8.12132 11.8787 8.625 12.5 8.625Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$1R = ["color"];
	var DragHandleDots2Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$1R);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5.5 4.625C6.12132 4.625 6.625 4.12132 6.625 3.5C6.625 2.87868 6.12132 2.375 5.5 2.375C4.87868 2.375 4.375 2.87868 4.375 3.5C4.375 4.12132 4.87868 4.625 5.5 4.625ZM9.5 4.625C10.1213 4.625 10.625 4.12132 10.625 3.5C10.625 2.87868 10.1213 2.375 9.5 2.375C8.87868 2.375 8.375 2.87868 8.375 3.5C8.375 4.12132 8.87868 4.625 9.5 4.625ZM10.625 7.5C10.625 8.12132 10.1213 8.625 9.5 8.625C8.87868 8.625 8.375 8.12132 8.375 7.5C8.375 6.87868 8.87868 6.375 9.5 6.375C10.1213 6.375 10.625 6.87868 10.625 7.5ZM5.5 8.625C6.12132 8.625 6.625 8.12132 6.625 7.5C6.625 6.87868 6.12132 6.375 5.5 6.375C4.87868 6.375 4.375 6.87868 4.375 7.5C4.375 8.12132 4.87868 8.625 5.5 8.625ZM10.625 11.5C10.625 12.1213 10.1213 12.625 9.5 12.625C8.87868 12.625 8.375 12.1213 8.375 11.5C8.375 10.8787 8.87868 10.375 9.5 10.375C10.1213 10.375 10.625 10.8787 10.625 11.5ZM5.5 12.625C6.12132 12.625 6.625 12.1213 6.625 11.5C6.625 10.8787 6.12132 10.375 5.5 10.375C4.87868 10.375 4.375 10.8787 4.375 11.5C4.375 12.1213 4.87868 12.625 5.5 12.625Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$20 = ["color"];
	var ExclamationTriangleIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$20);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8.4449 0.608765C8.0183 -0.107015 6.9817 -0.107015 6.55509 0.608766L0.161178 11.3368C-0.275824 12.07 0.252503 13 1.10608 13H13.8939C14.7475 13 15.2758 12.07 14.8388 11.3368L8.4449 0.608765ZM7.4141 1.12073C7.45288 1.05566 7.54712 1.05566 7.5859 1.12073L13.9798 11.8488C14.0196 11.9154 13.9715 12 13.8939 12H1.10608C1.02849 12 0.980454 11.9154 1.02018 11.8488L7.4141 1.12073ZM6.8269 4.48611C6.81221 4.10423 7.11783 3.78663 7.5 3.78663C7.88217 3.78663 8.18778 4.10423 8.1731 4.48612L8.01921 8.48701C8.00848 8.766 7.7792 8.98664 7.5 8.98664C7.2208 8.98664 6.99151 8.766 6.98078 8.48701L6.8269 4.48611ZM8.24989 10.476C8.24989 10.8902 7.9141 11.226 7.49989 11.226C7.08567 11.226 6.74989 10.8902 6.74989 10.476C6.74989 10.0618 7.08567 9.72599 7.49989 9.72599C7.9141 9.72599 8.24989 10.0618 8.24989 10.476Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$29 = ["color"];
	var FileIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$29);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.5 2C3.22386 2 3 2.22386 3 2.5V12.5C3 12.7761 3.22386 13 3.5 13H11.5C11.7761 13 12 12.7761 12 12.5V6H8.5C8.22386 6 8 5.77614 8 5.5V2H3.5ZM9 2.70711L11.2929 5H9V2.70711ZM2 2.5C2 1.67157 2.67157 1 3.5 1H8.5C8.63261 1 8.75979 1.05268 8.85355 1.14645L12.8536 5.14645C12.9473 5.24021 13 5.36739 13 5.5V12.5C13 13.3284 12.3284 14 11.5 14H3.5C2.67157 14 2 13.3284 2 12.5V2.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2b = ["color"];
	var FilePlusIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2b);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.5 2C3.22386 2 3 2.22386 3 2.5V12.5C3 12.7761 3.22386 13 3.5 13H11.5C11.7761 13 12 12.7761 12 12.5V4.70711L9.29289 2H3.5ZM2 2.5C2 1.67157 2.67157 1 3.5 1H9.5C9.63261 1 9.75979 1.05268 9.85355 1.14645L12.7803 4.07322C12.921 4.21388 13 4.40464 13 4.60355V12.5C13 13.3284 12.3284 14 11.5 14H3.5C2.67157 14 2 13.3284 2 12.5V2.5ZM4.75 7.5C4.75 7.22386 4.97386 7 5.25 7H7V5.25C7 4.97386 7.22386 4.75 7.5 4.75C7.77614 4.75 8 4.97386 8 5.25V7H9.75C10.0261 7 10.25 7.22386 10.25 7.5C10.25 7.77614 10.0261 8 9.75 8H8V9.75C8 10.0261 7.77614 10.25 7.5 10.25C7.22386 10.25 7 10.0261 7 9.75V8H5.25C4.97386 8 4.75 7.77614 4.75 7.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2j = ["color"];
	var FrameIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2j);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M11 1.5C11 1.22386 10.7761 1 10.5 1C10.2239 1 10 1.22386 10 1.5V4H5V1.5C5 1.22386 4.77614 1 4.5 1C4.22386 1 4 1.22386 4 1.5V4H1.5C1.22386 4 1 4.22386 1 4.5C1 4.77614 1.22386 5 1.5 5H4V10H1.5C1.22386 10 1 10.2239 1 10.5C1 10.7761 1.22386 11 1.5 11H4V13.5C4 13.7761 4.22386 14 4.5 14C4.77614 14 5 13.7761 5 13.5V11H10V13.5C10 13.7761 10.2239 14 10.5 14C10.7761 14 11 13.7761 11 13.5V11H13.5C13.7761 11 14 10.7761 14 10.5C14 10.2239 13.7761 10 13.5 10H11V5H13.5C13.7761 5 14 4.77614 14 4.5C14 4.22386 13.7761 4 13.5 4H11V1.5ZM10 10V5H5V10H10Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2l = ["color"];
	var GearIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2l);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M7.07095 0.650238C6.67391 0.650238 6.32977 0.925096 6.24198 1.31231L6.0039 2.36247C5.6249 2.47269 5.26335 2.62363 4.92436 2.81013L4.01335 2.23585C3.67748 2.02413 3.23978 2.07312 2.95903 2.35386L2.35294 2.95996C2.0722 3.2407 2.0232 3.6784 2.23493 4.01427L2.80942 4.92561C2.62307 5.2645 2.47227 5.62594 2.36216 6.00481L1.31209 6.24287C0.924883 6.33065 0.650024 6.6748 0.650024 7.07183V7.92897C0.650024 8.32601 0.924883 8.67015 1.31209 8.75794L2.36228 8.99603C2.47246 9.375 2.62335 9.73652 2.80979 10.0755L2.2354 10.9867C2.02367 11.3225 2.07267 11.7602 2.35341 12.041L2.95951 12.6471C3.24025 12.9278 3.67795 12.9768 4.01382 12.7651L4.92506 12.1907C5.26384 12.377 5.62516 12.5278 6.0039 12.6379L6.24198 13.6881C6.32977 14.0753 6.67391 14.3502 7.07095 14.3502H7.92809C8.32512 14.3502 8.66927 14.0753 8.75705 13.6881L8.99505 12.6383C9.37411 12.5282 9.73573 12.3773 10.0748 12.1909L10.986 12.7653C11.3218 12.977 11.7595 12.928 12.0403 12.6473L12.6464 12.0412C12.9271 11.7604 12.9761 11.3227 12.7644 10.9869L12.1902 10.076C12.3768 9.73688 12.5278 9.37515 12.638 8.99596L13.6879 8.75794C14.0751 8.67015 14.35 8.32601 14.35 7.92897V7.07183C14.35 6.6748 14.0751 6.33065 13.6879 6.24287L12.6381 6.00488C12.528 5.62578 12.3771 5.26414 12.1906 4.92507L12.7648 4.01407C12.9766 3.6782 12.9276 3.2405 12.6468 2.95975L12.0407 2.35366C11.76 2.07292 11.3223 2.02392 10.9864 2.23565L10.0755 2.80989C9.73622 2.62328 9.37437 2.47229 8.99505 2.36209L8.75705 1.31231C8.66927 0.925096 8.32512 0.650238 7.92809 0.650238H7.07095ZM4.92053 3.81251C5.44724 3.44339 6.05665 3.18424 6.71543 3.06839L7.07095 1.50024H7.92809L8.28355 3.06816C8.94267 3.18387 9.5524 3.44302 10.0794 3.81224L11.4397 2.9547L12.0458 3.56079L11.1882 4.92117C11.5573 5.44798 11.8164 6.0575 11.9321 6.71638L13.5 7.07183V7.92897L11.932 8.28444C11.8162 8.94342 11.557 9.55301 11.1878 10.0798L12.0453 11.4402L11.4392 12.0462L10.0787 11.1886C9.55192 11.5576 8.94241 11.8166 8.28355 11.9323L7.92809 13.5002H7.07095L6.71543 11.932C6.0569 11.8162 5.44772 11.5572 4.92116 11.1883L3.56055 12.046L2.95445 11.4399L3.81213 10.0794C3.4431 9.55266 3.18403 8.94326 3.06825 8.2845L1.50002 7.92897V7.07183L3.06818 6.71632C3.18388 6.05765 3.44283 5.44833 3.81171 4.92165L2.95398 3.561L3.56008 2.95491L4.92053 3.81251ZM9.02496 7.50008C9.02496 8.34226 8.34223 9.02499 7.50005 9.02499C6.65786 9.02499 5.97513 8.34226 5.97513 7.50008C5.97513 6.65789 6.65786 5.97516 7.50005 5.97516C8.34223 5.97516 9.02496 6.65789 9.02496 7.50008ZM9.92496 7.50008C9.92496 8.83932 8.83929 9.92499 7.50005 9.92499C6.1608 9.92499 5.07513 8.83932 5.07513 7.50008C5.07513 6.16084 6.1608 5.07516 7.50005 5.07516C8.83929 5.07516 9.92496 6.16084 9.92496 7.50008Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2u = ["color"];
	var HeadingIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2u);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8.75432 2.0502C8.50579 2.0502 8.30432 2.25167 8.30432 2.5002C8.30432 2.74873 8.50579 2.9502 8.75432 2.9502H9.94997V7.05004H5.04997V2.9502H6.25432C6.50285 2.9502 6.70432 2.74873 6.70432 2.5002C6.70432 2.25167 6.50285 2.0502 6.25432 2.0502H2.75432C2.50579 2.0502 2.30432 2.25167 2.30432 2.5002C2.30432 2.74873 2.50579 2.9502 2.75432 2.9502H3.94997V12.0502H2.75432C2.50579 12.0502 2.30432 12.2517 2.30432 12.5002C2.30432 12.7487 2.50579 12.9502 2.75432 12.9502H6.25432C6.50285 12.9502 6.70432 12.7487 6.70432 12.5002C6.70432 12.2517 6.50285 12.0502 6.25432 12.0502H5.04997V7.95004H9.94997V12.0502H8.75432C8.50579 12.0502 8.30432 12.2517 8.30432 12.5002C8.30432 12.7487 8.50579 12.9502 8.75432 12.9502H12.2543C12.5028 12.9502 12.7043 12.7487 12.7043 12.5002C12.7043 12.2517 12.5028 12.0502 12.2543 12.0502H11.05V2.9502H12.2543C12.5028 2.9502 12.7043 2.74873 12.7043 2.5002C12.7043 2.25167 12.5028 2.0502 12.2543 2.0502H8.75432Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2C = ["color"];
	var ImageIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2C);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M2.5 1H12.5C13.3284 1 14 1.67157 14 2.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V2.5C1 1.67157 1.67157 1 2.5 1ZM2.5 2C2.22386 2 2 2.22386 2 2.5V8.3636L3.6818 6.6818C3.76809 6.59551 3.88572 6.54797 4.00774 6.55007C4.12975 6.55216 4.24568 6.60372 4.32895 6.69293L7.87355 10.4901L10.6818 7.6818C10.8575 7.50607 11.1425 7.50607 11.3182 7.6818L13 9.3636V2.5C13 2.22386 12.7761 2 12.5 2H2.5ZM2 12.5V9.6364L3.98887 7.64753L7.5311 11.4421L8.94113 13H2.5C2.22386 13 2 12.7761 2 12.5ZM12.5 13H10.155L8.48336 11.153L11 8.6364L13 10.6364V12.5C13 12.7761 12.7761 13 12.5 13ZM6.64922 5.5C6.64922 5.03013 7.03013 4.64922 7.5 4.64922C7.96987 4.64922 8.35078 5.03013 8.35078 5.5C8.35078 5.96987 7.96987 6.35078 7.5 6.35078C7.03013 6.35078 6.64922 5.96987 6.64922 5.5ZM7.5 3.74922C6.53307 3.74922 5.74922 4.53307 5.74922 5.5C5.74922 6.46693 6.53307 7.25078 7.5 7.25078C8.46693 7.25078 9.25078 6.46693 9.25078 5.5C9.25078 4.53307 8.46693 3.74922 7.5 3.74922Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2D = ["color"];
	var InfoCircledIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2D);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M7.49991 0.876892C3.84222 0.876892 0.877075 3.84204 0.877075 7.49972C0.877075 11.1574 3.84222 14.1226 7.49991 14.1226C11.1576 14.1226 14.1227 11.1574 14.1227 7.49972C14.1227 3.84204 11.1576 0.876892 7.49991 0.876892ZM1.82707 7.49972C1.82707 4.36671 4.36689 1.82689 7.49991 1.82689C10.6329 1.82689 13.1727 4.36671 13.1727 7.49972C13.1727 10.6327 10.6329 13.1726 7.49991 13.1726C4.36689 13.1726 1.82707 10.6327 1.82707 7.49972ZM8.24992 4.49999C8.24992 4.9142 7.91413 5.24999 7.49992 5.24999C7.08571 5.24999 6.74992 4.9142 6.74992 4.49999C6.74992 4.08577 7.08571 3.74999 7.49992 3.74999C7.91413 3.74999 8.24992 4.08577 8.24992 4.49999ZM6.00003 5.99999H6.50003H7.50003C7.77618 5.99999 8.00003 6.22384 8.00003 6.49999V9.99999H8.50003H9.00003V11H8.50003H7.50003H6.50003H6.00003V9.99999H6.50003H7.00003V6.99999H6.50003H6.00003V5.99999Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2T = ["color"];
	var Link2Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2T);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8.51194 3.00541C9.18829 2.54594 10.0435 2.53694 10.6788 2.95419C10.8231 3.04893 10.9771 3.1993 11.389 3.61119C11.8009 4.02307 11.9513 4.17714 12.046 4.32141C12.4633 4.95675 12.4543 5.81192 11.9948 6.48827C11.8899 6.64264 11.7276 6.80811 11.3006 7.23511L10.6819 7.85383C10.4867 8.04909 10.4867 8.36567 10.6819 8.56093C10.8772 8.7562 11.1938 8.7562 11.389 8.56093L12.0077 7.94221L12.0507 7.89929C12.4203 7.52976 12.6568 7.2933 12.822 7.0502C13.4972 6.05623 13.5321 4.76252 12.8819 3.77248C12.7233 3.53102 12.4922 3.30001 12.1408 2.94871L12.0961 2.90408L12.0515 2.85942C11.7002 2.508 11.4692 2.27689 11.2277 2.11832C10.2377 1.46813 8.94398 1.50299 7.95001 2.17822C7.70691 2.34336 7.47044 2.57991 7.1009 2.94955L7.058 2.99247L6.43928 3.61119C6.24401 3.80645 6.24401 4.12303 6.43928 4.31829C6.63454 4.51355 6.95112 4.51355 7.14638 4.31829L7.7651 3.69957C8.1921 3.27257 8.35757 3.11027 8.51194 3.00541ZM4.31796 7.14672C4.51322 6.95146 4.51322 6.63487 4.31796 6.43961C4.12269 6.24435 3.80611 6.24435 3.61085 6.43961L2.99213 7.05833L2.94922 7.10124C2.57957 7.47077 2.34303 7.70724 2.17788 7.95035C1.50265 8.94432 1.4678 10.238 2.11799 11.2281C2.27656 11.4695 2.50766 11.7005 2.8591 12.0518L2.90374 12.0965L2.94837 12.1411C3.29967 12.4925 3.53068 12.7237 3.77214 12.8822C4.76219 13.5324 6.05589 13.4976 7.04986 12.8223C7.29296 12.6572 7.52943 12.4206 7.89896 12.051L7.89897 12.051L7.94188 12.0081L8.5606 11.3894C8.75586 11.1941 8.75586 10.8775 8.5606 10.6823C8.36533 10.487 8.04875 10.487 7.85349 10.6823L7.23477 11.301C6.80777 11.728 6.6423 11.8903 6.48794 11.9951C5.81158 12.4546 4.95642 12.4636 4.32107 12.0464C4.17681 11.9516 4.02274 11.8012 3.61085 11.3894C3.19896 10.9775 3.0486 10.8234 2.95385 10.6791C2.53661 10.0438 2.54561 9.18863 3.00507 8.51227C3.10993 8.35791 3.27224 8.19244 3.69924 7.76544L4.31796 7.14672ZM9.62172 6.08558C9.81698 5.89032 9.81698 5.57373 9.62172 5.37847C9.42646 5.18321 9.10988 5.18321 8.91461 5.37847L5.37908 8.91401C5.18382 9.10927 5.18382 9.42585 5.37908 9.62111C5.57434 9.81637 5.89092 9.81637 6.08619 9.62111L9.62172 6.08558Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2Z = ["color"];
	var ListBulletIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2Z);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M1.5 5.25C1.91421 5.25 2.25 4.91421 2.25 4.5C2.25 4.08579 1.91421 3.75 1.5 3.75C1.08579 3.75 0.75 4.08579 0.75 4.5C0.75 4.91421 1.08579 5.25 1.5 5.25ZM4 4.5C4 4.22386 4.22386 4 4.5 4H13.5C13.7761 4 14 4.22386 14 4.5C14 4.77614 13.7761 5 13.5 5H4.5C4.22386 5 4 4.77614 4 4.5ZM4.5 7C4.22386 7 4 7.22386 4 7.5C4 7.77614 4.22386 8 4.5 8H13.5C13.7761 8 14 7.77614 14 7.5C14 7.22386 13.7761 7 13.5 7H4.5ZM4.5 10C4.22386 10 4 10.2239 4 10.5C4 10.7761 4.22386 11 4.5 11H13.5C13.7761 11 14 10.7761 14 10.5C14 10.2239 13.7761 10 13.5 10H4.5ZM2.25 7.5C2.25 7.91421 1.91421 8.25 1.5 8.25C1.08579 8.25 0.75 7.91421 0.75 7.5C0.75 7.08579 1.08579 6.75 1.5 6.75C1.91421 6.75 2.25 7.08579 2.25 7.5ZM1.5 11.25C1.91421 11.25 2.25 10.9142 2.25 10.5C2.25 10.0858 1.91421 9.75 1.5 9.75C1.08579 9.75 0.75 10.0858 0.75 10.5C0.75 10.9142 1.08579 11.25 1.5 11.25Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$2_ = ["color"];
	var LockClosedIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$2_);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5 4.63601C5 3.76031 5.24219 3.1054 5.64323 2.67357C6.03934 2.24705 6.64582 1.9783 7.5014 1.9783C8.35745 1.9783 8.96306 2.24652 9.35823 2.67208C9.75838 3.10299 10 3.75708 10 4.63325V5.99999H5V4.63601ZM4 5.99999V4.63601C4 3.58148 4.29339 2.65754 4.91049 1.99307C5.53252 1.32329 6.42675 0.978302 7.5014 0.978302C8.57583 0.978302 9.46952 1.32233 10.091 1.99162C10.7076 2.65557 11 3.57896 11 4.63325V5.99999H12C12.5523 5.99999 13 6.44771 13 6.99999V13C13 13.5523 12.5523 14 12 14H3C2.44772 14 2 13.5523 2 13V6.99999C2 6.44771 2.44772 5.99999 3 5.99999H4ZM3 6.99999H12V13H3V6.99999Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3a = ["color"];
	var MixerHorizontalIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3a);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5.5 3C4.67157 3 4 3.67157 4 4.5C4 5.32843 4.67157 6 5.5 6C6.32843 6 7 5.32843 7 4.5C7 3.67157 6.32843 3 5.5 3ZM3 5C3.01671 5 3.03323 4.99918 3.04952 4.99758C3.28022 6.1399 4.28967 7 5.5 7C6.71033 7 7.71978 6.1399 7.95048 4.99758C7.96677 4.99918 7.98329 5 8 5H13.5C13.7761 5 14 4.77614 14 4.5C14 4.22386 13.7761 4 13.5 4H8C7.98329 4 7.96677 4.00082 7.95048 4.00242C7.71978 2.86009 6.71033 2 5.5 2C4.28967 2 3.28022 2.86009 3.04952 4.00242C3.03323 4.00082 3.01671 4 3 4H1.5C1.22386 4 1 4.22386 1 4.5C1 4.77614 1.22386 5 1.5 5H3ZM11.9505 10.9976C11.7198 12.1399 10.7103 13 9.5 13C8.28967 13 7.28022 12.1399 7.04952 10.9976C7.03323 10.9992 7.01671 11 7 11H1.5C1.22386 11 1 10.7761 1 10.5C1 10.2239 1.22386 10 1.5 10H7C7.01671 10 7.03323 10.0008 7.04952 10.0024C7.28022 8.8601 8.28967 8 9.5 8C10.7103 8 11.7198 8.8601 11.9505 10.0024C11.9668 10.0008 11.9833 10 12 10H13.5C13.7761 10 14 10.2239 14 10.5C14 10.7761 13.7761 11 13.5 11H12C11.9833 11 11.9668 10.9992 11.9505 10.9976ZM8 10.5C8 9.67157 8.67157 9 9.5 9C10.3284 9 11 9.67157 11 10.5C11 11.3284 10.3284 12 9.5 12C8.67157 12 8 11.3284 8 10.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3n = ["color"];
	var Pencil1Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3n);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M11.8536 1.14645C11.6583 0.951184 11.3417 0.951184 11.1465 1.14645L3.71455 8.57836C3.62459 8.66832 3.55263 8.77461 3.50251 8.89155L2.04044 12.303C1.9599 12.491 2.00189 12.709 2.14646 12.8536C2.29103 12.9981 2.50905 13.0401 2.69697 12.9596L6.10847 11.4975C6.2254 11.4474 6.3317 11.3754 6.42166 11.2855L13.8536 3.85355C14.0488 3.65829 14.0488 3.34171 13.8536 3.14645L11.8536 1.14645ZM4.42166 9.28547L11.5 2.20711L12.7929 3.5L5.71455 10.5784L4.21924 11.2192L3.78081 10.7808L4.42166 9.28547Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3o = ["color"];
	var Pencil2Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3o);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M12.1464 1.14645C12.3417 0.951184 12.6583 0.951184 12.8535 1.14645L14.8535 3.14645C15.0488 3.34171 15.0488 3.65829 14.8535 3.85355L10.9109 7.79618C10.8349 7.87218 10.7471 7.93543 10.651 7.9835L6.72359 9.94721C6.53109 10.0435 6.29861 10.0057 6.14643 9.85355C5.99425 9.70137 5.95652 9.46889 6.05277 9.27639L8.01648 5.34897C8.06455 5.25283 8.1278 5.16507 8.2038 5.08907L12.1464 1.14645ZM12.5 2.20711L8.91091 5.79618L7.87266 7.87267L8.12731 8.12732L10.2038 7.08907L13.7929 3.5L12.5 2.20711ZM9.99998 2L8.99998 3H4.9C4.47171 3 4.18056 3.00039 3.95552 3.01877C3.73631 3.03668 3.62421 3.06915 3.54601 3.10899C3.35785 3.20487 3.20487 3.35785 3.10899 3.54601C3.06915 3.62421 3.03669 3.73631 3.01878 3.95552C3.00039 4.18056 3 4.47171 3 4.9V11.1C3 11.5283 3.00039 11.8194 3.01878 12.0445C3.03669 12.2637 3.06915 12.3758 3.10899 12.454C3.20487 12.6422 3.35785 12.7951 3.54601 12.891C3.62421 12.9309 3.73631 12.9633 3.95552 12.9812C4.18056 12.9996 4.47171 13 4.9 13H11.1C11.5283 13 11.8194 12.9996 12.0445 12.9812C12.2637 12.9633 12.3758 12.9309 12.454 12.891C12.6422 12.7951 12.7951 12.6422 12.891 12.454C12.9309 12.3758 12.9633 12.2637 12.9812 12.0445C12.9996 11.8194 13 11.5283 13 11.1V6.99998L14 5.99998V11.1V11.1207C14 11.5231 14 11.8553 13.9779 12.1259C13.9549 12.407 13.9057 12.6653 13.782 12.908C13.5903 13.2843 13.2843 13.5903 12.908 13.782C12.6653 13.9057 12.407 13.9549 12.1259 13.9779C11.8553 14 11.5231 14 11.1207 14H11.1H4.9H4.87934C4.47686 14 4.14468 14 3.87409 13.9779C3.59304 13.9549 3.33469 13.9057 3.09202 13.782C2.7157 13.5903 2.40973 13.2843 2.21799 12.908C2.09434 12.6653 2.04506 12.407 2.0221 12.1259C1.99999 11.8553 1.99999 11.5231 2 11.1207V11.1206V11.1V4.9V4.87935V4.87932V4.87931C1.99999 4.47685 1.99999 4.14468 2.0221 3.87409C2.04506 3.59304 2.09434 3.33469 2.21799 3.09202C2.40973 2.71569 2.7157 2.40973 3.09202 2.21799C3.33469 2.09434 3.59304 2.04506 3.87409 2.0221C4.14468 1.99999 4.47685 1.99999 4.87932 2H4.87935H4.9H9.99998Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3r = ["color"];
	var PilcrowIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3r);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3 5.5C3 7.983 4.99169 9 7 9V12.5C7 12.7761 7.22386 13 7.5 13C7.77614 13 8 12.7761 8 12.5V9V3.1H9V12.5C9 12.7761 9.22386 13 9.5 13C9.77614 13 10 12.7761 10 12.5V3.1H11.5C11.8038 3.1 12.05 2.85376 12.05 2.55C12.05 2.24624 11.8038 2 11.5 2H9.5H8H7.5H7C4.99169 2 3 3.017 3 5.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3x = ["color"];
	var PlusIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3x);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8 2.75C8 2.47386 7.77614 2.25 7.5 2.25C7.22386 2.25 7 2.47386 7 2.75V7H2.75C2.47386 7 2.25 7.22386 2.25 7.5C2.25 7.77614 2.47386 8 2.75 8H7V12.25C7 12.5261 7.22386 12.75 7.5 12.75C7.77614 12.75 8 12.5261 8 12.25V8H12.25C12.5261 8 12.75 7.77614 12.75 7.5C12.75 7.22386 12.5261 7 12.25 7H8V2.75Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3A = ["color"];
	var QuestionMarkCircledIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3A);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M0.877075 7.49972C0.877075 3.84204 3.84222 0.876892 7.49991 0.876892C11.1576 0.876892 14.1227 3.84204 14.1227 7.49972C14.1227 11.1574 11.1576 14.1226 7.49991 14.1226C3.84222 14.1226 0.877075 11.1574 0.877075 7.49972ZM7.49991 1.82689C4.36689 1.82689 1.82708 4.36671 1.82708 7.49972C1.82708 10.6327 4.36689 13.1726 7.49991 13.1726C10.6329 13.1726 13.1727 10.6327 13.1727 7.49972C13.1727 4.36671 10.6329 1.82689 7.49991 1.82689ZM8.24993 10.5C8.24993 10.9142 7.91414 11.25 7.49993 11.25C7.08571 11.25 6.74993 10.9142 6.74993 10.5C6.74993 10.0858 7.08571 9.75 7.49993 9.75C7.91414 9.75 8.24993 10.0858 8.24993 10.5ZM6.05003 6.25C6.05003 5.57211 6.63511 4.925 7.50003 4.925C8.36496 4.925 8.95003 5.57211 8.95003 6.25C8.95003 6.74118 8.68002 6.99212 8.21447 7.27494C8.16251 7.30651 8.10258 7.34131 8.03847 7.37854L8.03841 7.37858C7.85521 7.48497 7.63788 7.61119 7.47449 7.73849C7.23214 7.92732 6.95003 8.23198 6.95003 8.7C6.95004 9.00376 7.19628 9.25 7.50004 9.25C7.8024 9.25 8.04778 9.00601 8.05002 8.70417L8.05056 8.7033C8.05924 8.6896 8.08493 8.65735 8.15058 8.6062C8.25207 8.52712 8.36508 8.46163 8.51567 8.37436L8.51571 8.37433C8.59422 8.32883 8.68296 8.27741 8.78559 8.21506C9.32004 7.89038 10.05 7.35382 10.05 6.25C10.05 4.92789 8.93511 3.825 7.50003 3.825C6.06496 3.825 4.95003 4.92789 4.95003 6.25C4.95003 6.55376 5.19628 6.8 5.50003 6.8C5.80379 6.8 6.05003 6.55376 6.05003 6.25Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3B = ["color"];
	var QuoteIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3B);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M9.42503 3.44136C10.0561 3.23654 10.7837 3.2402 11.3792 3.54623C12.7532 4.25224 13.3477 6.07191 12.7946 8C12.5465 8.8649 12.1102 9.70472 11.1861 10.5524C10.262 11.4 8.98034 11.9 8.38571 11.9C8.17269 11.9 8 11.7321 8 11.525C8 11.3179 8.17644 11.15 8.38571 11.15C9.06497 11.15 9.67189 10.7804 10.3906 10.236C10.9406 9.8193 11.3701 9.28633 11.608 8.82191C12.0628 7.93367 12.0782 6.68174 11.3433 6.34901C10.9904 6.73455 10.5295 6.95946 9.97725 6.95946C8.7773 6.95946 8.0701 5.99412 8.10051 5.12009C8.12957 4.28474 8.66032 3.68954 9.42503 3.44136ZM3.42503 3.44136C4.05614 3.23654 4.78366 3.2402 5.37923 3.54623C6.7532 4.25224 7.34766 6.07191 6.79462 8C6.54654 8.8649 6.11019 9.70472 5.1861 10.5524C4.26201 11.4 2.98034 11.9 2.38571 11.9C2.17269 11.9 2 11.7321 2 11.525C2 11.3179 2.17644 11.15 2.38571 11.15C3.06497 11.15 3.67189 10.7804 4.39058 10.236C4.94065 9.8193 5.37014 9.28633 5.60797 8.82191C6.06282 7.93367 6.07821 6.68174 5.3433 6.34901C4.99037 6.73455 4.52948 6.95946 3.97725 6.95946C2.7773 6.95946 2.0701 5.99412 2.10051 5.12009C2.12957 4.28474 2.66032 3.68954 3.42503 3.44136Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3D = ["color"];
	var ReaderIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3D);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M4.2 1H4.17741H4.1774C3.86936 0.999988 3.60368 0.999978 3.38609 1.02067C3.15576 1.04257 2.92825 1.09113 2.71625 1.22104C2.51442 1.34472 2.34473 1.51442 2.22104 1.71625C2.09113 1.92825 2.04257 2.15576 2.02067 2.38609C1.99998 2.60367 1.99999 2.86935 2 3.17738V3.1774V3.2V11.8V11.8226V11.8226C1.99999 12.1307 1.99998 12.3963 2.02067 12.6139C2.04257 12.8442 2.09113 13.0717 2.22104 13.2837C2.34473 13.4856 2.51442 13.6553 2.71625 13.779C2.92825 13.9089 3.15576 13.9574 3.38609 13.9793C3.60368 14 3.86937 14 4.17741 14H4.2H10.8H10.8226C11.1306 14 11.3963 14 11.6139 13.9793C11.8442 13.9574 12.0717 13.9089 12.2837 13.779C12.4856 13.6553 12.6553 13.4856 12.779 13.2837C12.9089 13.0717 12.9574 12.8442 12.9793 12.6139C13 12.3963 13 12.1306 13 11.8226V11.8V3.2V3.17741C13 2.86936 13 2.60368 12.9793 2.38609C12.9574 2.15576 12.9089 1.92825 12.779 1.71625C12.6553 1.51442 12.4856 1.34472 12.2837 1.22104C12.0717 1.09113 11.8442 1.04257 11.6139 1.02067C11.3963 0.999978 11.1306 0.999988 10.8226 1H10.8H4.2ZM3.23875 2.07368C3.26722 2.05623 3.32362 2.03112 3.48075 2.01618C3.64532 2.00053 3.86298 2 4.2 2H10.8C11.137 2 11.3547 2.00053 11.5193 2.01618C11.6764 2.03112 11.7328 2.05623 11.7613 2.07368C11.8285 2.11491 11.8851 2.17147 11.9263 2.23875C11.9438 2.26722 11.9689 2.32362 11.9838 2.48075C11.9995 2.64532 12 2.86298 12 3.2V11.8C12 12.137 11.9995 12.3547 11.9838 12.5193C11.9689 12.6764 11.9438 12.7328 11.9263 12.7613C11.8851 12.8285 11.8285 12.8851 11.7613 12.9263C11.7328 12.9438 11.6764 12.9689 11.5193 12.9838C11.3547 12.9995 11.137 13 10.8 13H4.2C3.86298 13 3.64532 12.9995 3.48075 12.9838C3.32362 12.9689 3.26722 12.9438 3.23875 12.9263C3.17147 12.8851 3.11491 12.8285 3.07368 12.7613C3.05624 12.7328 3.03112 12.6764 3.01618 12.5193C3.00053 12.3547 3 12.137 3 11.8V3.2C3 2.86298 3.00053 2.64532 3.01618 2.48075C3.03112 2.32362 3.05624 2.26722 3.07368 2.23875C3.11491 2.17147 3.17147 2.11491 3.23875 2.07368ZM5 10C4.72386 10 4.5 10.2239 4.5 10.5C4.5 10.7761 4.72386 11 5 11H8C8.27614 11 8.5 10.7761 8.5 10.5C8.5 10.2239 8.27614 10 8 10H5ZM4.5 7.5C4.5 7.22386 4.72386 7 5 7H10C10.2761 7 10.5 7.22386 10.5 7.5C10.5 7.77614 10.2761 8 10 8H5C4.72386 8 4.5 7.77614 4.5 7.5ZM5 4C4.72386 4 4.5 4.22386 4.5 4.5C4.5 4.77614 4.72386 5 5 5H10C10.2761 5 10.5 4.77614 10.5 4.5C10.5 4.22386 10.2761 4 10 4H5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3V = ["color"];
	var Share1Icon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3V);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5 7.50003C5 8.32845 4.32843 9.00003 3.5 9.00003C2.67157 9.00003 2 8.32845 2 7.50003C2 6.6716 2.67157 6.00003 3.5 6.00003C4.32843 6.00003 5 6.6716 5 7.50003ZM5.71313 8.66388C5.29445 9.45838 4.46048 10 3.5 10C2.11929 10 1 8.88074 1 7.50003C1 6.11931 2.11929 5.00003 3.5 5.00003C4.46048 5.00003 5.29445 5.54167 5.71313 6.33616L9.10424 4.21671C9.03643 3.98968 9 3.74911 9 3.50003C9 2.11932 10.1193 1.00003 11.5 1.00003C12.8807 1.00003 14 2.11932 14 3.50003C14 4.88074 12.8807 6.00003 11.5 6.00003C10.6915 6.00003 9.97264 5.61624 9.51566 5.0209L5.9853 7.22738C5.99502 7.31692 6 7.40789 6 7.50003C6 7.59216 5.99502 7.68312 5.9853 7.77267L9.51567 9.97915C9.97265 9.38382 10.6915 9.00003 11.5 9.00003C12.8807 9.00003 14 10.1193 14 11.5C14 12.8807 12.8807 14 11.5 14C10.1193 14 9 12.8807 9 11.5C9 11.2509 9.03643 11.0104 9.10425 10.7833L5.71313 8.66388ZM11.5 5.00003C12.3284 5.00003 13 4.32846 13 3.50003C13 2.6716 12.3284 2.00003 11.5 2.00003C10.6716 2.00003 10 2.6716 10 3.50003C10 4.32846 10.6716 5.00003 11.5 5.00003ZM13 11.5C13 12.3285 12.3284 13 11.5 13C10.6716 13 10 12.3285 10 11.5C10 10.6716 10.6716 10 11.5 10C12.3284 10 13 10.6716 13 11.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$3$ = ["color"];
	var SliderIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$3$);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M10.3004 7.49991C10.3004 8.4943 9.49426 9.30041 8.49988 9.30041C7.50549 9.30041 6.69938 8.4943 6.69938 7.49991C6.69938 6.50553 7.50549 5.69942 8.49988 5.69942C9.49426 5.69942 10.3004 6.50553 10.3004 7.49991ZM11.205 8C10.9699 9.28029 9.84816 10.2504 8.49988 10.2504C7.1516 10.2504 6.0299 9.28029 5.79473 8H0.5C0.223858 8 0 7.77614 0 7.5C0 7.22386 0.223858 7 0.5 7H5.7947C6.0298 5.71962 7.15154 4.74942 8.49988 4.74942C9.84822 4.74942 10.97 5.71962 11.2051 7H14.5C14.7761 7 15 7.22386 15 7.5C15 7.77614 14.7761 8 14.5 8H11.205Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4h = ["color"];
	var StrikethroughIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4h);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5.00003 3.25C5.00003 2.97386 4.77617 2.75 4.50003 2.75C4.22389 2.75 4.00003 2.97386 4.00003 3.25V7.10003H2.49998C2.27906 7.10003 2.09998 7.27912 2.09998 7.50003C2.09998 7.72094 2.27906 7.90003 2.49998 7.90003H4.00003V8.55C4.00003 10.483 5.56703 12.05 7.50003 12.05C9.43303 12.05 11 10.483 11 8.55V7.90003H12.5C12.7209 7.90003 12.9 7.72094 12.9 7.50003C12.9 7.27912 12.7209 7.10003 12.5 7.10003H11V3.25C11 2.97386 10.7762 2.75 10.5 2.75C10.2239 2.75 10 2.97386 10 3.25V7.10003H5.00003V3.25ZM5.00003 7.90003V8.55C5.00003 9.93071 6.11932 11.05 7.50003 11.05C8.88074 11.05 10 9.93071 10 8.55V7.90003H5.00003Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4l = ["color"];
	var TableIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4l);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8 2H12.5C12.7761 2 13 2.22386 13 2.5V5H8V2ZM7 5V2H2.5C2.22386 2 2 2.22386 2 2.5V5H7ZM2 6V9H7V6H2ZM8 6H13V9H8V6ZM8 10H13V12.5C13 12.7761 12.7761 13 12.5 13H8V10ZM2 12.5V10H7V13H2.5C2.22386 13 2 12.7761 2 12.5ZM1 2.5C1 1.67157 1.67157 1 2.5 1H12.5C13.3284 1 14 1.67157 14 2.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V2.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4n = ["color"];
	var TextIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4n);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.94993 2.95002L3.94993 4.49998C3.94993 4.74851 3.74845 4.94998 3.49993 4.94998C3.2514 4.94998 3.04993 4.74851 3.04993 4.49998V2.50004C3.04993 2.45246 3.05731 2.40661 3.07099 2.36357C3.12878 2.18175 3.29897 2.05002 3.49993 2.05002H11.4999C11.6553 2.05002 11.7922 2.12872 11.8731 2.24842C11.9216 2.32024 11.9499 2.40682 11.9499 2.50002L11.9499 2.50004V4.49998C11.9499 4.74851 11.7485 4.94998 11.4999 4.94998C11.2514 4.94998 11.0499 4.74851 11.0499 4.49998V2.95002H8.04993V12.05H9.25428C9.50281 12.05 9.70428 12.2515 9.70428 12.5C9.70428 12.7486 9.50281 12.95 9.25428 12.95H5.75428C5.50575 12.95 5.30428 12.7486 5.30428 12.5C5.30428 12.2515 5.50575 12.05 5.75428 12.05H6.94993V2.95002H3.94993Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4o = ["color"];
	var TextAlignBottomIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4o);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.89949 5.50002C3.89949 5.27911 3.7204 5.10003 3.49949 5.10003C3.27857 5.10003 3.09949 5.27911 3.09949 5.50002L3.09949 12.5343L1.78233 11.2172C1.62612 11.061 1.37285 11.061 1.21664 11.2172C1.06043 11.3734 1.06043 11.6267 1.21664 11.7829L3.21664 13.7829C3.29166 13.8579 3.3934 13.9 3.49949 13.9C3.60557 13.9 3.70732 13.8579 3.78233 13.7829L5.78233 11.7829C5.93854 11.6267 5.93854 11.3734 5.78233 11.2172C5.62612 11.061 5.37285 11.061 5.21664 11.2172L3.89949 12.5343L3.89949 5.50002ZM8.49998 13C8.22383 13 7.99998 12.7762 7.99998 12.5C7.99998 12.2239 8.22383 12 8.49998 12H14.5C14.7761 12 15 12.2239 15 12.5C15 12.7762 14.7761 13 14.5 13H8.49998ZM8.49998 10C8.22383 10 7.99998 9.77617 7.99998 9.50002C7.99998 9.22388 8.22383 9.00002 8.49998 9.00002H14.5C14.7761 9.00002 15 9.22388 15 9.50002C15 9.77617 14.7761 10 14.5 10H8.49998ZM7.99998 6.50002C7.99998 6.77617 8.22383 7.00002 8.49998 7.00002H14.5C14.7761 7.00002 15 6.77617 15 6.50002C15 6.22388 14.7761 6.00002 14.5 6.00002H8.49998C8.22383 6.00002 7.99998 6.22388 7.99998 6.50002Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4r = ["color"];
	var TextAlignLeftIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4r);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M2 4.5C2 4.22386 2.22386 4 2.5 4H12.5C12.7761 4 13 4.22386 13 4.5C13 4.77614 12.7761 5 12.5 5H2.5C2.22386 5 2 4.77614 2 4.5ZM2 7.5C2 7.22386 2.22386 7 2.5 7H7.5C7.77614 7 8 7.22386 8 7.5C8 7.77614 7.77614 8 7.5 8H2.5C2.22386 8 2 7.77614 2 7.5ZM2 10.5C2 10.2239 2.22386 10 2.5 10H10.5C10.7761 10 11 10.2239 11 10.5C11 10.7761 10.7761 11 10.5 11H2.5C2.22386 11 2 10.7761 2 10.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4u = ["color"];
	var TextAlignTopIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4u);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M3.89949 9.49998C3.89949 9.72089 3.7204 9.89997 3.49949 9.89997C3.27857 9.89997 3.09949 9.72089 3.09949 9.49998L3.09949 2.46566L1.78233 3.78282C1.62612 3.93903 1.37285 3.93903 1.21664 3.78282C1.06043 3.62661 1.06043 3.37334 1.21664 3.21713L3.21664 1.21713C3.29166 1.14212 3.3934 1.09998 3.49949 1.09998C3.60557 1.09998 3.70732 1.14212 3.78233 1.21713L5.78233 3.21713C5.93854 3.37334 5.93854 3.62661 5.78233 3.78282C5.62612 3.93903 5.37285 3.93903 5.21664 3.78282L3.89949 2.46566L3.89949 9.49998ZM8.49998 1.99998C8.22383 1.99998 7.99998 2.22383 7.99998 2.49998C7.99998 2.77612 8.22383 2.99998 8.49998 2.99998H14.5C14.7761 2.99998 15 2.77612 15 2.49998C15 2.22383 14.7761 1.99998 14.5 1.99998H8.49998ZM8.49998 4.99998C8.22383 4.99998 7.99998 5.22383 7.99998 5.49998C7.99998 5.77612 8.22383 5.99998 8.49998 5.99998H14.5C14.7761 5.99998 15 5.77612 15 5.49998C15 5.22383 14.7761 4.99998 14.5 4.99998H8.49998ZM7.99998 8.49998C7.99998 8.22383 8.22383 7.99998 8.49998 7.99998H14.5C14.7761 7.99998 15 8.22383 15 8.49998C15 8.77612 14.7761 8.99998 14.5 8.99998H8.49998C8.22383 8.99998 7.99998 8.77612 7.99998 8.49998Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4v = ["color"];
	var TextNoneIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4v);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M13.3536 2.35355C13.5488 2.15829 13.5488 1.84171 13.3536 1.64645C13.1583 1.45118 12.8417 1.45118 12.6464 1.64645L11.9291 2.36383C11.9159 2.32246 11.897 2.28368 11.8732 2.24845C11.7923 2.12875 11.6554 2.05005 11.5001 2.05005H3.50005C3.29909 2.05005 3.1289 2.18178 3.07111 2.3636C3.05743 2.40665 3.05005 2.45249 3.05005 2.50007V4.50001C3.05005 4.74854 3.25152 4.95001 3.50005 4.95001C3.74858 4.95001 3.95005 4.74854 3.95005 4.50001V2.95005H6.95006V7.34284L1.64645 12.6464C1.45118 12.8417 1.45118 13.1583 1.64645 13.3536C1.84171 13.5488 2.15829 13.5488 2.35355 13.3536L6.95006 8.75705V12.0501H5.7544C5.50587 12.0501 5.3044 12.2515 5.3044 12.5001C5.3044 12.7486 5.50587 12.9501 5.7544 12.9501H9.2544C9.50293 12.9501 9.7044 12.7486 9.7044 12.5001C9.7044 12.2515 9.50293 12.0501 9.2544 12.0501H8.05006V7.65705L13.3536 2.35355ZM8.05006 6.24284L11.0501 3.24283V2.95005H8.05006V6.24284Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4G = ["color"];
	var TrashIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4G);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4U = ["color"];
	var ViewHorizontalIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4U);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M1.5 2H13.5C13.7761 2 14 2.22386 14 2.5V7H1V2.5C1 2.22386 1.22386 2 1.5 2ZM1 8V12.5C1 12.7761 1.22386 13 1.5 13H13.5C13.7761 13 14 12.7761 14 12.5V8H1ZM0 2.5C0 1.67157 0.671573 1 1.5 1H13.5C14.3284 1 15 1.67157 15 2.5V12.5C15 13.3284 14.3284 14 13.5 14H1.5C0.671573 14 0 13.3284 0 12.5V2.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});
	var _excluded$4W = ["color"];
	var ViewVerticalIcon = forwardRef(function (_ref, forwardedRef) {
	  var _ref$color = _ref.color,
	      color = _ref$color === void 0 ? 'currentColor' : _ref$color,
	      props = _objectWithoutPropertiesLoose(_ref, _excluded$4W);
	  return createElement("svg", Object.assign({
	    width: "15",
	    height: "15",
	    viewBox: "0 0 15 15",
	    fill: "none",
	    xmlns: "http://www.w3.org/2000/svg"
	  }, props, {
	    ref: forwardedRef
	  }), createElement("path", {
	    d: "M8 2H13.5C13.7761 2 14 2.22386 14 2.5V12.5C14 12.7761 13.7761 13 13.5 13H8V2ZM7 2H1.5C1.22386 2 1 2.22386 1 2.5V12.5C1 12.7761 1.22386 13 1.5 13H7V2ZM0 2.5C0 1.67157 0.671573 1 1.5 1H13.5C14.3284 1 15 1.67157 15 2.5V12.5C15 13.3284 14.3284 14 13.5 14H1.5C0.671573 14 0 13.3284 0 12.5V2.5Z",
	    fill: color,
	    fillRule: "evenodd",
	    clipRule: "evenodd"
	  }));
	});

	var __assign = function() {
	    __assign = Object.assign || function __assign(t) {
	        for (var s, i = 1, n = arguments.length; i < n; i++) {
	            s = arguments[i];
	            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
	        }
	        return t;
	    };
	    return __assign.apply(this, arguments);
	};
	function __rest(s, e) {
	    var t = {};
	    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
	        t[p] = s[p];
	    if (s != null && typeof Object.getOwnPropertySymbols === "function")
	        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
	            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
	                t[p[i]] = s[p[i]];
	        }
	    return t;
	}
	typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
	    var e = new Error(message);
	    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
	};
	var Code1 = function (_a) {
	    var _b = _a.size, size = _b === void 0 ? 24 : _b, _c = _a.color, color = _c === void 0 ? 'currentColor' : _c, props = __rest(_a, ["size", "color"]);
	    return (jsx("svg", __assign({ width: size, height: size, viewBox: "0 0 15 15", fill: "none", xmlns: "http://www.w3.org/2000/svg" }, props, { children: jsx("path", { d: "M9.14645 3.85355C8.95118 3.65829 8.95118 3.34178 9.14645 3.14652C9.34171 2.95126 9.65822 2.95126 9.85348 3.14652L13.8535 7.14652C14.0487 7.34178 14.0487 7.65829 13.8535 7.85355L9.85348 11.8536C9.65822 12.0488 9.34171 12.0488 9.14645 11.8536C8.95118 11.6583 8.95118 11.3418 9.14645 11.1465L12.7929 7.50004L9.14645 3.85355ZM1.14645 7.85355C0.951184 7.65829 0.951184 7.34178 1.14645 7.14652L5.14645 3.14652C5.34171 2.95126 5.65822 2.95126 5.85348 3.14652C6.04874 3.34178 6.04874 3.65829 5.85348 3.85355L2.20699 7.50004L5.85348 11.1465C6.04874 11.3418 6.04874 11.6583 5.85348 11.8536C5.65822 12.0488 5.34171 12.0488 5.14645 11.8536L1.14645 7.85355Z", fill: color }) })));
	};
	var FolderAdd = function (_a) {
	    var _b = _a.size, size = _b === void 0 ? 24 : _b, _c = _a.color, color = _c === void 0 ? 'currentColor' : _c, props = __rest(_a, ["size", "color"]);
	    return (jsx("svg", __assign({ width: size, height: size, viewBox: "0 0 15 15", fill: "none", xmlns: "http://www.w3.org/2000/svg" }, props, { children: jsx("path", { d: "M5.5 3C6.15293 3 6.70703 3.41766 6.91309 4H12.5C13.3284 4 14 4.67157 14 5.5V11.5C14 12.3284 13.3284 13 12.5 13H2.5C1.67157 13 1 12.3284 1 11.5V4.5C1 3.67157 1.67157 3 2.5 3H5.5ZM2.5 4C2.22386 4 2 4.22386 2 4.5V11.5C2 11.7761 2.22386 12 2.5 12H12.5C12.7761 12 13 11.7761 13 11.5V5.5C13 5.22386 12.7761 5 12.5 5H6.5C6.25829 5 6.05629 4.82855 6.00977 4.60059L5.99023 4.39941C5.94371 4.17145 5.74171 4 5.5 4H2.5ZM7.5 6C7.77614 6 8 6.22386 8 6.5V8H9.5C9.77614 8 10 8.22386 10 8.5C10 8.77614 9.77614 9 9.5 9H8V10.5C8 10.7761 7.77614 11 7.5 11C7.22386 11 7 10.7761 7 10.5V9H5.5C5.22386 9 5 8.77614 5 8.5C5 8.22386 5.22386 8 5.5 8H7V6.5C7 6.22386 7.22386 6 7.5 6Z", fill: color }) })));
	};
	var InterfaceText = function (_a) {
	    var _b = _a.size, size = _b === void 0 ? 24 : _b, _c = _a.color, color = _c === void 0 ? 'currentColor' : _c, props = __rest(_a, ["size", "color"]);
	    return (jsx("svg", __assign({ width: size, height: size, viewBox: "0 0 15 15", fill: "none", xmlns: "http://www.w3.org/2000/svg" }, props, { children: jsx("path", { "fill-rule": "evenodd", "clip-rule": "evenodd", d: "M2 1.99997H13V13H2L2 1.99997ZM1 1.99997C1 1.44768 1.44772 0.999969 2 0.999969H13C13.5523 0.999969 14 1.44768 14 1.99997V13C14 13.5523 13.5523 14 13 14H2C1.44772 14 1 13.5523 1 13V1.99997ZM7.50014 2.74997C7.71088 2.74997 7.899 2.88211 7.97049 3.08036L10.9705 11.3999C11.0642 11.6597 10.9295 11.9462 10.6697 12.0399C10.41 12.1336 10.1235 11.9989 10.0298 11.7392L9.04783 9.016H5.95245L4.97049 11.7392C4.87682 11.9989 4.5903 12.1336 4.33053 12.0399C4.07076 11.9462 3.93611 11.6597 4.02978 11.3999L7.02978 3.08036C7.10127 2.88211 7.28939 2.74997 7.50014 2.74997ZM7.50014 4.72396L8.74132 8.166H6.25895L7.50014 4.72396Z", fill: color }) })));
	};
	var Tag = function (_a) {
	    var _b = _a.size, size = _b === void 0 ? 24 : _b, _c = _a.color, color = _c === void 0 ? 'currentColor' : _c, props = __rest(_a, ["size", "color"]);
	    return (jsx("svg", __assign({ width: size, height: size, viewBox: "0 0 15 15", fill: "none", xmlns: "http://www.w3.org/2000/svg" }, props, { children: jsx("path", { d: "M6.45618 0.23645C6.58865 0.236549 6.71601 0.289254 6.80969 0.382935L14.588 8.16125C14.7829 8.35648 14.783 8.67312 14.588 8.86829L8.93079 14.5255C8.73562 14.7205 8.41898 14.7204 8.22375 14.5255L0.445435 6.74719C0.351754 6.65351 0.299049 6.52615 0.29895 6.39368V1.23645C0.29895 0.684165 0.746666 0.236451 1.29895 0.23645H6.45618ZM1.29895 6.18665L8.57727 13.464L13.5265 8.51477L6.24915 1.23645H1.29895V6.18665ZM4.12512 3.00012C4.67734 3.0002 5.12512 3.44788 5.12512 4.00012C5.12504 4.55229 4.6773 5.00005 4.12512 5.00012C3.57289 5.00012 3.1252 4.55234 3.12512 4.00012C3.12512 3.44784 3.57284 3.00012 4.12512 3.00012Z", fill: color }) })));
	};

	const ATTRIBUTES = { fillRule: "fill-rule", clipRule: "clip-rule", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin" };
	const escapeAttribute = (value) => String(value).replaceAll("&", "&amp;").replaceAll("\"", "&quot;");
	function markup(node) {
	  if (node === null || node === undefined || node === false) return ""
	  if (typeof node !== "object") return String(node)
	  if (Array.isArray(node)) return node.map(markup).join("")
	  const attributes = Object.entries(node.props)
	    .filter(([name, value]) => name !== "ref" && name !== "children" && value !== undefined && value !== null)
	    .map(([name, value]) => ` ${ATTRIBUTES[name] ?? name}="${escapeAttribute(value)}"`)
	    .join("");
	  return `<${node.tag}${attributes}>${markup(node.children)}</${node.tag}>`
	}
	const PROPS = { "aria-hidden": "true", focusable: "false", class: "vowel-icon" };
	const svg = (Icon) => markup(Icon.render ? Icon.render(PROPS, null) : Icon(PROPS));
	const ICONS = {
	  gear: svg(GearIcon),
	  plus: svg(PlusIcon),
	  file: svg(FileIcon),
	  filePlus: svg(FilePlusIcon),
	  folderPlus: svg(FolderAdd),
	  more: svg(DotsHorizontalIcon),
	  close: svg(Cross2Icon),
	  text: svg(TextIcon),
	  date: svg(CalendarIcon),
	  boolean: svg(CheckboxIcon),
	  list: svg(ListBulletIcon),
	  code: svg(CodeIcon),
	  long: svg(TextAlignLeftIcon),
	  object: svg(ActivityLogIcon),
	  objects: svg(DashboardIcon),
	  tag: svg(Tag),
	  slider: svg(SliderIcon),
	  color: svg(ColorWheelIcon),
	  paragraph: svg(PilcrowIcon),
	  inlineCode: svg(Code1),
	  highlight: svg(InterfaceText),
	  strikethrough: svg(StrikethroughIcon),
	  footnote: svg(TextAlignBottomIcon),
	  definition: svg(TextAlignTopIcon),
	  link: svg(Link2Icon),
	  image: svg(ImageIcon),
	  number: svg(FrameIcon),
	  grip: svg(DragHandleDots2Icon),
	  chevronDown: svg(ChevronDownIcon),
	  chevronRight: svg(ChevronRightIcon),
	  trash: svg(TrashIcon),
	  copy: svg(CopyIcon),
	  edit: svg(Pencil1Icon),
	  page: svg(ReaderIcon),
	  read: svg(ReaderIcon),
	  editMode: svg(Pencil2Icon),
	  table: svg(TableIcon),
	  board: svg(ViewVerticalIcon),
	  info: svg(InfoCircledIcon),
	  tip: svg(CheckCircledIcon),
	  warning: svg(ExclamationTriangleIcon),
	  share: svg(Share1Icon),
	  quote: svg(QuoteIcon),
	  heading: svg(HeadingIcon),
	  divider: svg(DividerHorizontalIcon),
	  listing: svg(ViewHorizontalIcon),
	  select: svg(MixerHorizontalIcon),
	  alert: svg(CardStackIcon),
	  help: svg(QuestionMarkCircledIcon),
	  clear: svg(TextNoneIcon),
	  lock: svg(LockClosedIcon),
	  check: svg(CheckIcon)
	};

	var root$t = from_html(`<button type="button" class="vowel-button"><!>Edit code</button>`);
	var root_1$i = from_html(`<!><label>Language <input class="vowel-field" type="text" placeholder="Plain text" size="10" spellcheck="false"/></label>`, 1);
	var root_2$g = from_html(`<div class="vowel-diagram-drawn svelte-xu6hes" contenteditable="false"></div>`);
	var root_3$d = from_html(`<!><!><pre><!></pre>`, 1);
	var root_4$a = from_html(`<label>Language <input class="vowel-field" type="text" placeholder="Plain text" size="10" spellcheck="false"/></label>`);
	var root_5$9 = from_html(`<!><!>`, 1);

	const $$css$f = {
		hash: 'svelte-xu6hes',
		code: '\n  /* The drawing is the build\'s figure\'s content, its title and its\n     svg, laid out as the figure lays them out. */.vowel-diagram-drawn.svelte-xu6hes {display:contents;user-select:none;}\n\n  /* The code is the content\'s width, under the drawing, as a code\n     block is, not centered with the drawing. */.vowel-diagram > pre {align-self:stretch;margin-block-start:1lh;&[hidden] {display:none;}}'
	};

	function CodeBlock($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$f);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const languageClass = user_derived(() => get$1(node).language ? `language-${get$1(node).language}` : "");

		// A mermaid block's diagram, as the page last built it (app.svelte.js),
		// its title and its drawing. The block shows the diagram, and its code
		// under "Edit code", or always when the build couldn't draw it.
		const diagram = user_derived(() => get$1(node).language === "mermaid" ? rendered.get(get$1(node).id) : null);

		let editingCode = state(false);
		const codePath = user_derived(() => [...$$props.path, "code"]);

		// The caret in the code (an undo can put it there) shows the code too.
		const caretInCode = user_derived(() => {
			const selection = svedit.session.selection;

			return selection?.type === "text" && get$1(codePath).every((step, index) => selection.path?.[index] === step);
		});

		const showCode = user_derived(() => !get$1(diagram) || get$1(editingCode) || get$1(caretInCode));

		/**
		 * Shows the code with the caret at its end, once it is on the page,
		 * or hides it again.
		 */
		async function toggleCode() {
			set(editingCode, !get$1(showCode));

			if (!get$1(editingCode)) return;

			await tick();
			document.querySelector("main .svedit-canvas")?.focus();

			const end = get$1(node).code.content.length;
			const tr = svedit.session.tr;

			tr.set_selection({
				type: "text",
				path: get$1(codePath),
				anchor_offset: end,
				focus_offset: end
			});

			svedit.session.apply(tr);
		}

		function setLanguage(event) {
			const value = event.currentTarget.value.trim().toLowerCase();

			if (value === get$1(node).language) return;

			const tr = svedit.session.tr;

			tr.set([...$$props.path, "language"], value);
			svedit.session.apply(tr);
		}

		/** Enter in the language's field is done with it. */
		function commit(event) {
			if (event.key !== "Enter" || event.isComposing) return;

			event.preventDefault();
			event.currentTarget.blur();
		}

		var fragment = comment();
		var node_1 = first_child(fragment);

		{
			var consequent_2 = ($$anchor) => {
				Node$1($$anchor, {
					get path() {
						return $$props.path;
					},
					tag: 'figure',
					class: 'diagram vowel-diagram',
					children: ($$anchor, $$slotProps) => {
						var fragment_2 = root_3$d();
						var node_2 = first_child(fragment_2);

						BlockBar(node_2, {
							get path() {
								return $$props.path;
							},
							label: 'Diagram',
							children: ($$anchor, $$slotProps) => {
								var fragment_3 = root_1$i();
								var node_3 = first_child(fragment_3);

								{
									var consequent = ($$anchor) => {
										var button = root$t();
										var node_4 = child(button);

										html(node_4, () => ICONS.code);
										template_effect(() => set_attribute(button, 'aria-pressed', get$1(showCode)));
										delegated('mousedown', button, (event) => event.preventDefault());
										delegated('click', button, toggleCode);
										append($$anchor, button);
									};

									if_block(node_3, ($$render) => {
										if (get$1(diagram)) $$render(consequent);
									});
								}

								var label = sibling(node_3);
								var input = sibling(child(label));
								template_effect(() => set_value(input, get$1(node).language));
								delegated('change', input, setLanguage);
								delegated('keydown', input, commit);
								append($$anchor, fragment_3);
							},
							$$slots: { default: true }
						});

						var node_5 = sibling(node_2);

						{
							var consequent_1 = ($$anchor) => {
								var div = root_2$g();

								html(div, () => get$1(diagram), true);
								append($$anchor, div);
							};

							if_block(node_5, ($$render) => {
								if (get$1(diagram)) $$render(consequent_1);
							});
						}

						var pre = sibling(node_5);
						var node_6 = child(pre);

						TextProperty(node_6, {
							tag: 'code',
							get class() {
								return get$1(languageClass);
							},

							get path() {
								return get$1(codePath);
							},
							placeholder: 'Diagram'
						});

						template_effect(() => {
							set_class(pre, 1, clsx(get$1(languageClass)), 'svelte-xu6hes');
							set_attribute(pre, 'hidden', !get$1(showCode));
						});

						append($$anchor, fragment_2);
					},
					$$slots: { default: true }
				});
			};

			var alternate = ($$anchor) => {
				Node$1($$anchor, {
					get path() {
						return $$props.path;
					},
					tag: 'pre',
					get class() {
						return get$1(languageClass);
					},

					children: ($$anchor, $$slotProps) => {
						var fragment_5 = root_5$9();
						var node_7 = first_child(fragment_5);

						BlockBar(node_7, {
							get path() {
								return $$props.path;
							},
							label: 'Code',
							children: ($$anchor, $$slotProps) => {
								var label_1 = root_4$a();
								var input_1 = sibling(child(label_1));
								template_effect(() => set_value(input_1, get$1(node).language));
								delegated('change', input_1, setLanguage);
								delegated('keydown', input_1, commit);
								append($$anchor, label_1);
							},
							$$slots: { default: true }
						});

						var node_8 = sibling(node_7);

						{
							let $0 = user_derived(() => [...$$props.path, "code"]);

							TextProperty(node_8, {
								tag: 'code',
								get class() {
									return get$1(languageClass);
								},

								get path() {
									return get$1($0);
								},
								placeholder: 'Code'
							});
						}

						append($$anchor, fragment_5);
					},
					$$slots: { default: true }
				});
			};

			if_block(node_1, ($$render) => {
				if (get$1(node).language === "mermaid") $$render(consequent_2); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['mousedown', 'click', 'change', 'keydown']);

	var root$s = from_html(`<hr contenteditable="false"/>`);

	function ThematicBreak($$anchor, $$props) {
		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				var hr = root$s();

				append($$anchor, hr);
			},
			$$slots: { default: true }
		});
	}

	var root$r = from_html(`<figcaption> </figcaption>`);
	var root_1$h = from_html(`<img/> <!>`, 1);
	var root_2$f = from_html(`<div class="vowel-image-empty">Add an image</div>`);
	var root_3$c = from_html(`<figure contenteditable="false" class="vowel-image" data-vowel-raw=""><!> <button type="button" class="vowel-raw-edit">Edit image</button></figure>`);

	function Image($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const html$1 = user_derived(() => rendered.get(get$1(node).id));

		function edit(event) {
			event.preventDefault();
			window.dispatchEvent(new CustomEvent("vowel-edit-image", { detail: { path: $$props.path } }));
		}

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "url"]);

					CustomProperty($$anchor, {
						get path() {
							return get$1($0);
						},

						children: ($$anchor, $$slotProps) => {
							var figure = root_3$c();
							var node_1 = child(figure);

							{
								var consequent = ($$anchor) => {
									var fragment_2 = comment();
									var node_2 = first_child(fragment_2);

									html(node_2, () => get$1(html$1));
									append($$anchor, fragment_2);
								};

								var consequent_2 = ($$anchor) => {
									var fragment_3 = root_1$h();
									var img = first_child(fragment_3);
									var node_3 = sibling(img, 2);

									{
										var consequent_1 = ($$anchor) => {
											var figcaption = root$r();
											var text = only_child(figcaption, true);

											template_effect(() => set_text(text, get$1(node).caption));
											append($$anchor, figcaption);
										};

										if_block(node_3, ($$render) => {
											if (get$1(node).caption) $$render(consequent_1);
										});
									}

									template_effect(() => {
										set_attribute(img, 'src', get$1(node).url);
										set_attribute(img, 'alt', get$1(node).alt);
									});

									append($$anchor, fragment_3);
								};

								var alternate = ($$anchor) => {
									var div = root_2$f();

									append($$anchor, div);
								};

								if_block(node_1, ($$render) => {
									if (get$1(html$1)) $$render(consequent); else if (get$1(node).url) $$render(consequent_2, 1); else $$render(alternate, -1);
								});
							}

							var button = sibling(node_1, 2);
							delegated('mousedown', button, (event) => event.preventDefault());
							delegated('click', button, edit);
							append($$anchor, figure);
						},
						$$slots: { default: true }
					});
				}
			},
			$$slots: { default: true }
		});

		pop();
	}

	delegate(['mousedown', 'click']);

	var root$q = from_html(`<div class="vowel-raw-rendered"></div>`);
	var root_1$g = from_html(`<pre class="vowel-raw-source"> </pre>`);
	var root_2$e = from_html(`<div contenteditable="false" class="vowel-raw" data-vowel-raw=""><!> <button type="button" class="vowel-raw-edit">Edit markdown</button></div>`);

	function Raw($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const html$1 = user_derived(() => rendered.get(get$1(node).id));

		// Edited as markdown in a dialog: a textarea inside the editable
		// canvas would have its keys taken by the editor.
		function edit(event) {
			event.preventDefault();
			window.dispatchEvent(new CustomEvent("vowel-edit-raw", { detail: { path: $$props.path } }));
		}

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "markdown"]);

					CustomProperty($$anchor, {
						get path() {
							return get$1($0);
						},

						children: ($$anchor, $$slotProps) => {
							var div = root_2$e();
							var node_1 = child(div);

							{
								var consequent = ($$anchor) => {
									var div_1 = root$q();

									html(div_1, () => get$1(html$1), true);
									append($$anchor, div_1);
								};

								var alternate = ($$anchor) => {
									var pre = root_1$g();
									var text = only_child(pre, true);

									template_effect(() => set_text(text, get$1(node).markdown || "Empty markdown block"));
									append($$anchor, pre);
								};

								if_block(node_1, ($$render) => {
									if (get$1(html$1)) $$render(consequent); else $$render(alternate, -1);
								});
							}

							var button = sibling(node_1, 2);
							delegated('mousedown', button, (event) => event.preventDefault());
							delegated('click', button, edit);
							append($$anchor, div);
						},
						$$slots: { default: true }
					});
				}
			},
			$$slots: { default: true }
		});

		pop();
	}

	delegate(['mousedown', 'click']);

	const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
	function escape(text) {
	  return text.replace(/[&<>"]/g, character => ESCAPES[character])
	}
	const RULES = [
	  [/(?<!!)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => `<span class="vowel-wikilink">${label ?? target}</span>`],
	  [/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text) => `<span class="vowel-link">${text}</span>`],
	  [/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, (_, __, text) => `<strong>${text}</strong>`],
	  [/(?<![*_\w])([*_])(?=\S)(.+?)(?<=\S)\1(?![*_\w])/g, (_, __, text) => `<em>${text}</em>`],
	  [/~~(?=\S)(.+?)(?<=\S)~~/g, (_, text) => `<del>${text}</del>`],
	  [/==(?=\S)(.+?)(?<=\S)==/g, (_, text) => `<mark>${text}</mark>`],
	  [/(^|\s)(#[\w\-/]*\w)/g, (_, space, tag) => `${space}<span class="vowel-hashtag">${tag}</span>`],
	  [/\\([\\`*_{}[\]()#+\-.!|~=])/g, (_, character) => character]
	];
	function inlineHTML(markdown) {
	  const codes = [];
	  const shielded = escape(markdown ?? "").replace(/`([^`]+)`/g, (_, code) => {
	    codes.push(code);
	    return `\u0000${codes.length - 1}\u0000`
	  });
	  const html = RULES.reduce((text, [pattern, replace]) => text.replace(pattern, replace), shielded);
	  return html.replace(/\u0000(\d+)\u0000/g, (_, index) => `<code>${codes[Number(index)]}</code>`)
	}

	var root$p = from_html(`<button type="button"> </button>`);
	var root_1$f = from_html(`<div class="vowel-table-tools vowel-menu svelte-v1dnzy" role="toolbar" aria-label="Table"><span class="group svelte-v1dnzy">Row <button type="button" title="Insert a row above" class="svelte-v1dnzy">↑＋</button> <button type="button" title="Insert a row below" class="svelte-v1dnzy">↓＋</button> <button type="button" title="Delete this row" class="svelte-v1dnzy">✕</button></span> <span class="group svelte-v1dnzy">Column <button type="button" title="Insert a column to the left" class="svelte-v1dnzy">←＋</button> <button type="button" title="Insert a column to the right" class="svelte-v1dnzy">→＋</button> <button type="button" title="Delete this column" class="svelte-v1dnzy">✕</button></span> <span class="group svelte-v1dnzy"></span></div>`);
	var root_2$d = from_html(`<div class="cell svelte-v1dnzy" contenteditable="plaintext-only" role="textbox" tabindex="0"></div>`);
	var root_3$b = from_html(`<div class="cell svelte-v1dnzy" role="button" tabindex="-1"></div>`);
	var root_4$9 = from_html(`<tr></tr>`);
	var root_5$8 = from_html(`<figure class="table vowel-table svelte-v1dnzy" contenteditable="false"><!> <table class="svelte-v1dnzy"></table> <button type="button" class="add-row svelte-v1dnzy" title="Add a row">＋ Row</button> <button type="button" class="add-column svelte-v1dnzy" title="Add a column">＋</button></figure>`);

	const $$css$e = {
		hash: 'svelte-v1dnzy',
		code: '.vowel-table.svelte-v1dnzy {position:relative;z-index:2;margin:0;padding-inline-end:28px;padding-block-end:28px;}table.svelte-v1dnzy {inline-size:100%;}th.svelte-v1dnzy,\n  td.svelte-v1dnzy {padding:0;vertical-align:top;}.cell.svelte-v1dnzy {min-block-size:1.6em;padding:0.35em 0.5em;outline:none;cursor:text;white-space:pre-wrap;}.cell[contenteditable].svelte-v1dnzy {font-family:var(--fontfamily-monospace, ui-monospace, monospace);font-size:0.9em;box-shadow:inset 0 0 0 2px rgb(35 131 226 / 0.6);border-radius:2px;}.cell.svelte-v1dnzy:empty::before {content:attr(data-placeholder);opacity:0.35;}.add-row.svelte-v1dnzy,\n  .add-column.svelte-v1dnzy {position:absolute;color:inherit;background:none;border:0;border-radius:4px;font:inherit;opacity:0;cursor:pointer;}.add-row.svelte-v1dnzy {inset-inline:0 28px;inset-block-end:2px;block-size:26px;}.add-column.svelte-v1dnzy {inset-block:0 28px;inset-inline-end:2px;inline-size:26px;}.vowel-table.svelte-v1dnzy:hover .add-row:where(.svelte-v1dnzy),\n  .vowel-table.svelte-v1dnzy:hover .add-column:where(.svelte-v1dnzy) {opacity:0.45;background:color-mix(in oklab, currentColor 6%, transparent);}.add-row.svelte-v1dnzy:hover,\n  .add-column.svelte-v1dnzy:hover {opacity:1 !important;}.vowel-table-tools.svelte-v1dnzy {position:absolute;inset-block-end:calc(100% + 6px);inset-inline-start:0;display:flex;gap:1ch;padding:0.5em 1ch;white-space:nowrap;}.group.svelte-v1dnzy {display:flex;gap:2px;align-items:center;color:color-mix(in oklab, currentColor 60%, transparent);}.group.svelte-v1dnzy + .group:where(.svelte-v1dnzy) {padding-inline-start:10px;border-inline-start:1px solid color-mix(in oklab, currentColor 12%, transparent);}.vowel-table-tools.svelte-v1dnzy button:where(.svelte-v1dnzy) {padding:4px 8px;color:var(--color-text-body, CanvasText);background:none;border:0;border-radius:4px;font:inherit;cursor:pointer;}.vowel-table-tools.svelte-v1dnzy button:where(.svelte-v1dnzy):hover:not(:disabled),\n  .vowel-table-tools.svelte-v1dnzy button.on:where(.svelte-v1dnzy) {background:color-mix(in oklab, currentColor 8%, transparent);}.vowel-table-tools.svelte-v1dnzy button:where(.svelte-v1dnzy):disabled {opacity:0.35;}'
	};

	function Table($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$e);

		// A table, edited in place: each cell is its markdown while the caret
		// is in it, and rendered otherwise. Tab and Enter move between cells,
		// and run past the end into a new row. The cells are an island in the
		// editor: their keys and input never reach Svedit, which owns
		// everything else on the page.
		const svedit = getContext("svedit");

		const node = user_derived(() => svedit.session.get($$props.path));
		const rows = user_derived(() => Math.ceil(get$1(node).cells.length / get$1(node).columns));
		let editing = state(null);
		let figure = state(null);

		/** Commits new cells (and columns and alignments) as one change. */
		function commit(
			cells,
			columns = get$1(node).columns,
			align = get$1(node).align
		) {
			const tr = svedit.session.tr;

			tr.set([...$$props.path, "cells"], cells);

			if (columns !== get$1(node).columns) tr.set([...$$props.path, "columns"], columns);
			if (align !== get$1(node).align) tr.set([...$$props.path, "align"], align);

			svedit.session.apply(tr);
		}

		async function focusCell(index, atEnd = true) {
			set(editing, index, true);
			await tick();

			const cell = get$1(figure)?.querySelector(`[data-cell="${index}"]`);

			if (!cell) return;

			cell.focus();

			const range = document.createRange();

			range.selectNodeContents(cell);
			range.collapse(!atEnd);

			const selection = window.getSelection();

			selection.removeAllRanges();
			selection.addRange(range);
		}

		/** The cell's text, set once when it opens, so typing is never re-rendered under the caret. */
		function cellText(element, index) {
			element.textContent = untrack(() => get$1(node).cells[index] ?? "");
		}

		function oninput(event, index) {
			const value = event.currentTarget.textContent.replace(/\n/g, " ");

			commit(get$1(node).cells.map((cell, at) => at === index ? value : cell));
		}

		const addRow = (after) => {
			const cells = [...get$1(node).cells];

			cells.splice((after + 1) * get$1(node).columns, 0, ...Array(get$1(node).columns).fill(""));
			commit(cells);
		};

		const removeRow = (row) => {
			if (get$1(rows) <= 1) return;

			const cells = [...get$1(node).cells];

			cells.splice(row * get$1(node).columns, get$1(node).columns);
			commit(cells);
		};

		const addColumn = (after) => {
			const columns = get$1(node).columns + 1;

			const cells = Array.from({ length: get$1(rows) }, (_, row) => {
				const values = get$1(node).cells.slice(row * get$1(node).columns, (row + 1) * get$1(node).columns);

				values.splice(after + 1, 0, "");

				return values;
			}).flat();

			const align = [...get$1(node).align];

			align.splice(after + 1, 0, "");
			commit(cells, columns, align);
		};

		const removeColumn = (column) => {
			if (get$1(node).columns <= 1) return;

			const cells = get$1(node).cells.filter((_, index) => index % get$1(node).columns !== column);

			commit(cells, get$1(node).columns - 1, get$1(node).align.filter((_, index) => index !== column));
		};

		const alignColumn = (column, value) => commit(get$1(node).cells, get$1(node).columns, get$1(node).align.map((current, index) => index === column ? value : current));

		async function onkeydown(event, index) {
			const last = get$1(node).cells.length - 1;

			if (event.key === "Tab") {
				event.preventDefault();

				if (event.shiftKey) return index > 0 && focusCell(index - 1);

				if (index === last) {
					addRow(get$1(rows) - 1);
					await tick();
				}

				return focusCell(index + 1, false);
			}

			if (event.key === "Enter" && !event.isComposing) {
				event.preventDefault();

				const below = index + get$1(node).columns;

				if (below > last) {
					addRow(get$1(rows) - 1);
					await tick();
				}

				return focusCell(below);
			}

			if (event.key === "Escape") {
				event.preventDefault();
				set(editing, null);
				event.currentTarget.blur();
			}
		}

		// Everything that happens in the table stays in it: Svedit listens
		// for keys, input, clipboard and pointer events on the canvas and the
		// window, and would take them for its own selection. Svelte delegates
		// most events to the root it is mounted on, Svedit's handlers among
		// them, so those are stopped by a Svelte handler on the table, after
		// the cells' own; the rest (the clipboard, drops, composition) Svelte
		// doesn't delegate, and are stopped where they pass the table.
		const stop = (event) => event.stopPropagation();

		function isolate(element) {
			const types = [
				"paste",
				"copy",
				"cut",
				"keypress",
				"compositionstart",
				"compositionend",
				"drop",
				"dragover"
			];

			for (const type of types) element.addEventListener(type, stop);

			return () => types.forEach((type) => element.removeEventListener(type, stop));
		}

		const column = user_derived(() => get$1(editing) === null ? null : get$1(editing) % get$1(node).columns);

		const row = user_derived(() => get$1(editing) === null
			? null
			: Math.floor(get$1(editing) / get$1(node).columns));

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				{
					let $0 = user_derived(() => [...$$props.path, "cells"]);

					CustomProperty($$anchor, {
						get path() {
							return get$1($0);
						},

						children: ($$anchor, $$slotProps) => {
							var figure_1 = root_5$8();
							var node_1 = child(figure_1);

							{
								var consequent = ($$anchor) => {
									var div = root_1$f();
									var span = child(div);
									var button = sibling(child(span));
									var button_1 = sibling(button, 2);
									var button_2 = sibling(button_1, 2);

									var span_1 = sibling(span, 2);
									var button_3 = sibling(child(span_1));
									var button_4 = sibling(button_3, 2);
									var button_5 = sibling(button_4, 2);

									var span_2 = sibling(span_1, 2);

									each(
										span_2,
										20,
										() => [
											["", "Default"],
											["left", "Left"],
											["center", "Center"],
											["right", "Right"]
										],
										index,
										($$anchor, $$item) => {
											var $$array = user_derived(() => to_array($$item, 2));
											let value = () => get$1($$array)[0];
											let label = () => get$1($$array)[1];
											var button_6 = root$p();
											let classes;
											var text = only_child(button_6, true);

											template_effect(
												($0) => {
													set_attribute(button_6, 'title', `Align ${$0 ?? ''}`);
													classes = set_class(button_6, 1, 'svelte-v1dnzy', null, classes, { on: (get$1(node).align[get$1(column)] ?? "") === value() });
													set_text(text, label());
												},
												[() => label().toLowerCase()]
											);

											delegated('mousedown', button_6, (event) => event.preventDefault());

											delegated('click', button_6, () => {
												alignColumn(get$1(column), value());
											});

											append($$anchor, button_6);
										}
									);

									template_effect(() => {
										button_2.disabled = get$1(rows) <= 1;
										button_5.disabled = get$1(node).columns <= 1;
									});

									delegated('mousedown', button, (event) => event.preventDefault());

									delegated('click', button, () => {
										addRow(get$1(row) - 1);
									});

									delegated('mousedown', button_1, (event) => event.preventDefault());

									delegated('click', button_1, () => {
										addRow(get$1(row));
									});

									delegated('mousedown', button_2, (event) => event.preventDefault());

									delegated('click', button_2, () => {
										removeRow(get$1(row));
										set(editing, null);
									});

									delegated('mousedown', button_3, (event) => event.preventDefault());

									delegated('click', button_3, () => {
										addColumn(get$1(column) - 1);
									});

									delegated('mousedown', button_4, (event) => event.preventDefault());

									delegated('click', button_4, () => {
										addColumn(get$1(column));
									});

									delegated('mousedown', button_5, (event) => event.preventDefault());

									delegated('click', button_5, () => {
										removeColumn(get$1(column));
										set(editing, null);
									});

									append($$anchor, div);
								};

								if_block(node_1, ($$render) => {
									if (get$1(editing) !== null) $$render(consequent);
								});
							}

							var table = sibling(node_1, 2);

							each(table, 20, () => Array.from({ length: get$1(rows) }, (_, index) => index), (rowIndex) => rowIndex, ($$anchor, rowIndex) => {
								var tr_1 = root_4$9();

								each(tr_1, 20, () => Array.from({ length: get$1(node).columns }, (_, index) => rowIndex * get$1(node).columns + index), (index) => index, ($$anchor, index) => {
									const Cell = user_derived(() => rowIndex === 0 ? "th" : "td");
									var fragment_2 = comment();
									var node_2 = first_child(fragment_2);

									element(node_2, () => get$1(Cell), false, ($$element, $$anchor) => {
										attribute_effect(
											$$element,
											() => ({
												class: '',
												style: '',
												[STYLE]: {
													'text-align': get$1(node).align[index % get$1(node).columns] || null
												}
											}),
											void 0,
											void 0,
											void 0,
											'svelte-v1dnzy'
										);

										var fragment_3 = comment();
										var node_3 = first_child(fragment_3);

										{
											var consequent_1 = ($$anchor) => {
												var div_1 = root_2$d();

												attach(div_1, () => (element) => cellText(element, index));
												template_effect(() => set_attribute(div_1, 'data-cell', index));
												delegated('input', div_1, (event) => oninput(event, index));
												delegated('keydown', div_1, (event) => onkeydown(event, index));

												event('blur', div_1, () => {
													if (get$1(editing) === index) set(editing, null);
												});

												append($$anchor, div_1);
											};

											var alternate = ($$anchor) => {
												var div_2 = root_3$b();

												html(div_2, () => inlineHTML(get$1(node).cells[index]), true);
												template_effect(() => set_attribute(div_2, 'data-placeholder', rowIndex === 0 ? "Heading" : ""));
												delegated('mousedown', div_2, (event) => event.preventDefault());

												delegated('click', div_2, () => {
													focusCell(index);
												});

												append($$anchor, div_2);
											};

											if_block(node_3, ($$render) => {
												if (get$1(editing) === index) $$render(consequent_1); else $$render(alternate, -1);
											});
										}

										append($$anchor, fragment_3);
									});

									append($$anchor, fragment_2);
								});
								append($$anchor, tr_1);
							});

							var button_7 = sibling(table, 2);
							var button_8 = sibling(button_7, 2);
							bind_this(figure_1, ($$value) => set(figure, $$value), () => get$1(figure));
							attach(figure_1, () => isolate);
							delegated('keydown', figure_1, stop);
							delegated('keyup', figure_1, stop);
							delegated('beforeinput', figure_1, stop);
							delegated('input', figure_1, stop);
							delegated('mousedown', figure_1, stop);
							delegated('pointerdown', figure_1, stop);
							delegated('click', figure_1, stop);
							delegated('mousedown', button_7, (event) => event.preventDefault());

							delegated('click', button_7, () => {
								const first = get$1(node).cells.length;

								addRow(get$1(rows) - 1);
								focusCell(first, false);
							});

							delegated('mousedown', button_8, (event) => event.preventDefault());

							delegated('click', button_8, () => {
								addColumn(get$1(node).columns - 1);
							});

							append($$anchor, figure_1);
						},
						$$slots: { default: true }
					});
				}
			},
			$$slots: { default: true }
		});

		pop();
	}

	delegate([
		'keydown',
		'keyup',
		'beforeinput',
		'input',
		'mousedown',
		'pointerdown',
		'click'
	]);

	const VIEWS = [
	  { id: "", label: "Cards" },
	  { id: "table", label: "Table" },
	  { id: "kanban", label: "Board" }
	];
	const ORDERINGS = [
	  { id: "", label: "Position, then date" },
	  { id: "chronological", label: "Date" },
	  { id: "alphabetical", label: "Title" }
	];
	function readListing(line) {
	  const [pages, search = ""] = line.trim().split(/\?(.*)/s);
	  const params = new URLSearchParams(search);
	  const flag = (name) => params.has(name) && !/^(false|0|no|off)$/i.test(params.get(name) ?? "");
	  return {
	    pages,
	    view: params.get("view") ?? "",
	    column: params.get("column") ?? "",
	    columns: params.get("columns") ?? "",
	    properties: params.get("properties") ?? "",
	    count: params.get("count") ?? "",
	    tag: params.get("tag") ?? "",
	    ordering: params.get("ordering") ?? "",
	    position: params.get("position") ?? "",
	    reverse: flag("reverse"),
	    content: flag("content"),
	    rest: [...params].filter(([name]) => !KNOWN.has(name))
	  }
	}
	const KNOWN = new Set(["view", "column", "columns", "properties", "count", "tag", "ordering", "position", "reverse", "content"]);
	function writeListing(listing) {
	  const entries = [
	    ["view", listing.view],
	    ["column", listing.column && listing.column !== DEFAULT_COLUMN ? listing.column : ""],
	    ["columns", (listing.columns ?? "").split(",").map(value => value.trim()).filter(Boolean).join(",")],
	    ["properties", listing.properties.replace(/\s+/g, "")],
	    ["count", String(listing.count ?? "").trim()],
	    ["tag", listing.tag.trim().replace(/^#/, "")],
	    ["ordering", listing.ordering],
	    ["position", (listing.position ?? "").trim()],
	    ["reverse", listing.reverse ? "true" : ""],
	    ["content", listing.content ? "true" : ""],
	    ...listing.rest
	  ].filter(([, value]) => value);
	  const search = entries.map(([name, value]) => `${name}=${value}`).join("&");
	  return `${listing.pages.trim() || "./*"}${search ? `?${search}` : ""}`
	}

	const DELETED = "vowel-editor-deleted";
	async function goWhenBuilt(url) {
	  for (let attempt = 0; attempt < 40; attempt++) {
	    const response = await fetch(url, { method: "HEAD", cache: "no-store" }).catch(() => null);
	    if (response?.ok) break
	    await new Promise(resolve => setTimeout(resolve, 150));
	  }
	  if (dirtyState()) await save();
	  location.href = url;
	}
	async function newPage(where = {}) {
	  const listed = await command("editor-folders", where.parentURL ? { parentURL: where.parentURL } : {}).catch(() => ({ folders: [] }));
	  const start = listed.parent ?? currentFolder();
	  const existing = listed.folders.map(folder => folder.path);
	  const folders = existing.includes(start) ? existing : [...existing, start].sort();
	  const state = { titleValue: "", pageKind: where.kind ?? "page", folder: start, error: null, restorable: null };
	  for (;;) {
	    const answer = await ask({ ...state, kind: "newPage", folders, newFolders: folders.filter(folder => !existing.includes(folder)) });
	    if (!answer) return
	    Object.assign(state, { titleValue: answer.title, pageKind: answer.kind, folder: answer.folder, error: null, restorable: null });
	    if (answer.restore) {
	      const restored = await command("editor-restore", { path: answer.restore });
	      toast("Restored the page.");
	      return goWhenBuilt(restored.url)
	    }
	    const result = await command("editor-create", { folder: answer.folder, title: answer.title, kind: answer.kind }).catch(error => ({ error: "failed", message: error.message }));
	    if (!result.error) {
	      toast(`Created ${result.path}.`);
	      return goWhenBuilt(result.url)
	    }
	    state.error = result.message;
	    state.restorable = result.deleted ? result.path : null;
	  }
	}
	async function openInternal(element) {
	  const href = element.dataset.href;
	  if (href) {
	    if (dirtyState()) await save();
	    location.href = href;
	    return
	  }
	  const title = (element.dataset.target ?? "").split("#")[0].split("/").at(-1).trim();
	  if (!title) return
	  const yes = await ask({ kind: "confirm", title: `Create “${title}”?`, message: `No page is called ${title} yet. Make one in ${currentFolder() || "the site's root"}, and go to it?`, confirm: "Create page" });
	  if (!yes) return
	  const result = await command("editor-create", { folder: currentFolder(), title }).catch(error => ({ error: "failed", message: error.message }));
	  if (result.error) {
	    toast(result.message, "error");
	    return
	  }
	  return goWhenBuilt(result.url)
	}
	function currentFolder() {
	  const path = app.path ?? "";
	  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ""
	}
	async function deletePage() {
	  if (!app.path) return
	  const title = app.title.value || app.path;
	  const confirmed = await ask({
	    kind: "confirm",
	    title: `Delete “${title}”?`,
	    message: "The page leaves the site. Its file stays, marked status: deleted, so it can be restored.",
	    confirm: "Delete",
	    danger: true
	  });
	  if (!confirmed) return
	  if (dirtyState()) await save();
	  const first = await command("editor-delete", { path: app.path });
	  const result = first.warning
	    ? (await ask({ kind: "confirm", title: "Delete anyway?", message: first.message, confirm: "Delete", danger: true })) ? await command("editor-delete", { path: app.path, force: true }) : null
	    : first;
	  if (!result) return
	  if (result.error) {
	    toast(result.message, "error");
	    return
	  }
	  sessionStorage.setItem(DELETED, JSON.stringify({ path: app.path, title, url: location.pathname }));
	  const crumbs = [...document.querySelectorAll("main > nav[aria-label=Breadcrumbs] a[href]")];
	  const parent = crumbs.at(-2)?.getAttribute("href") ?? "/";
	  location.href = parent;
	}
	function offerUndo() {
	  const stored = sessionStorage.getItem(DELETED);
	  if (!stored) return
	  sessionStorage.removeItem(DELETED);
	  const { path, title, url } = JSON.parse(stored);
	  toast(`Deleted “${title}”.`, "info", {
	    label: "Undo",
	    run: async () => {
	      await command("editor-restore", { path });
	      goWhenBuilt(url);
	    }
	  });
	}
	async function editSource() {
	  if (!app.path) return
	  if (dirtyState()) await save();
	  const opened = await command("editor-open", { path: app.path });
	  if (opened.missing) return
	  const text = await ask({ kind: "markdown", title: app.path, value: opened.text, wide: true });
	  if (text === null || text === undefined || text === opened.text) return
	  const result = await command("editor-replace", { path: app.path, hash: opened.hash, text });
	  if (result.error === "conflict") {
	    const overwrite = await ask({ kind: "confirm", title: "The file changed", message: `${result.message} Write yours over it?`, confirm: "Overwrite", danger: true });
	    if (!overwrite) return
	    await command("editor-replace", { path: app.path, hash: null, text, force: true });
	  }
	  await reload();
	  toast("Saved the page's source.");
	}

	var root$o = from_html(`<button type="button"> </button>`);
	var root_1$e = from_html(`<code class="svelte-1yf0bl5"> </code> <span class="views svelte-1yf0bl5" role="group" aria-label="View"></span> <button type="button" class="settings svelte-1yf0bl5">Settings</button>`, 1);
	var root_2$c = from_html(`<input class="vowel-field" type="text" size="36" spellcheck="false"/>`);
	var root_3$a = from_html(`<span class="kind svelte-1yf0bl5"> </span> <!>`, 1);
	var root_4$8 = from_html(`<div class="rendered svelte-1yf0bl5"></div>`);
	var root_5$7 = from_html(`<p class="pending svelte-1yf0bl5"> </p>`);
	var root_6$7 = from_html(`<div contenteditable="false" data-vowel-raw=""><!></div>`);
	var root_7$6 = from_html(`<!> <!>`, 1);

	const $$css$d = {
		hash: 'svelte-1yf0bl5',
		code: '.vowel-embed.svelte-1yf0bl5 {position:relative;z-index:2;border-radius:6px;outline:1px solid transparent;outline-offset:6px;transition:outline-color 0.15s;}.vowel-embed.svelte-1yf0bl5:hover {outline-color:color-mix(in oklab, currentColor 12%, transparent);}.kind.svelte-1yf0bl5 {flex:none;font-weight:600;white-space:nowrap;}code.svelte-1yf0bl5 {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.views.svelte-1yf0bl5 {display:flex;padding:3px;background:color-mix(in oklab, currentColor 6%, transparent);border-radius:5px;}button.svelte-1yf0bl5 {padding:4px 10px;color:var(--color-text-body, CanvasText);background:none;border:0;border-radius:4px;font:inherit;cursor:pointer;}button.svelte-1yf0bl5:hover {background:color-mix(in oklab, currentColor 8%, transparent);}.views.svelte-1yf0bl5 button.on:where(.svelte-1yf0bl5) {background:var(--color-background-menu, Canvas);box-shadow:0 1px 2px rgb(15 15 15 / 0.15);}.stale.svelte-1yf0bl5 .rendered:where(.svelte-1yf0bl5) {opacity:0.45;transition:opacity 0.2s;}.pending.svelte-1yf0bl5 {padding:1em;font-size:0.9em;opacity:0.6;border:1px dashed color-mix(in oklab, currentColor 25%, transparent);border-radius:6px;}\n\n  /* The theme styles a listing that is a direct child of the content\n     (components.css), which an embed\'s isn\'t. */.rendered.svelte-1yf0bl5 > ul.listing {display:flex;flex-direction:column;list-style:none;padding:0;}.rendered.svelte-1yf0bl5 > ul.listing.view_kanban {flex-direction:row;}.rendered.svelte-1yf0bl5 ul.view_kanban > li > ul > li[draggable="true"] {cursor:grab;}.rendered.svelte-1yf0bl5 .vowel-dragging {opacity:0.4;}.rendered.svelte-1yf0bl5 ul.view_kanban > li.vowel-drop {box-shadow:inset 0 0 0 2px rgb(35 131 226 / 0.5);}'
	};

	function Embed($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$d);

		// A listing, a card or a link preview: one line of markdown that the
		// page renders as something else. Shown as the page renders it, with
		// a bar to change it: a listing's view, or its settings in a dialog.
		// A board (a kanban listing) takes its cards being dragged between
		// columns, which sets its column's property on the card's page.
		const svedit = getContext("svedit");

		const node = user_derived(() => svedit.session.get($$props.path));
		const kind = user_derived(() => embedKind(get$1(node).value));
		const listing = user_derived(() => get$1(kind) === "listing" ? readListing(get$1(node).value) : null);

		// What the page last rendered for it; stale while an edit is built.
		const html$1 = user_derived(() => rendered.get(get$1(node).id));

		// The line the rendering is of: the one the page had when it last
		// rendered. Until an edit is built, the old rendering shows, faded.
		let renderedFor = state(proxy(untrack(() => get$1(node).value)));

		const stale = user_derived(() => Boolean(get$1(html$1)) && get$1(renderedFor) !== get$1(node).value);

		user_effect(() => {
			get$1(html$1);
			set(renderedFor, untrack(() => svedit.session.get($$props.path)?.value ?? null), true);
		});

		const LABELS = { listing: "Page list", card: "Card", preview: "Link preview" };

		function setValue(value) {
			if (!value || value === get$1(node).value) return;

			const tr = svedit.session.tr;

			tr.set([...$$props.path, "value"], value);
			svedit.session.apply(tr);
		}

		/** Enter in the link's field is done with it. */
		function commit(event) {
			if (event.key !== "Enter" || event.isComposing) return;

			event.preventDefault();
			event.currentTarget.blur();
		}

		function configure(event) {
			event.preventDefault();
			window.dispatchEvent(new CustomEvent("vowel-edit-embed", { detail: { path: $$props.path } }));
		}

		function view(event, id) {
			event.preventDefault();
			setValue(writeListing({ ...get$1(listing), view: id }));
		}

		// Dragging a card between a board's columns, or up and down one.
		const drag = { card: null, from: undefined, index: -1 };

		const cardURL = (card) => card.querySelector("h1 a[href], a[href]")?.getAttribute("href");

		/** The column's cards, without the one being dragged. */
		const othersIn = (column) => [...column.querySelectorAll(":scope > ul > li")].filter((card) => card !== drag.card);

		/** Where a drop at this height goes among the column's other cards. */
		function dropIndex(column, y) {
			return othersIn(column).filter((card) => {
				const rect = card.getBoundingClientRect();

				return rect.top + rect.height / 2 < y;
			}).length;
		}

		/**
		 * A card moved up or down (per Sam, Dec 9): its column is renumbered
		 * in a property of each page, which the listing names
		 * (`?position=rank`). The first time, a dialog says so and asks which
		 * property, one of the pages' numbered ones or a new one; the listing
		 * keeps the answer.
		 */
		async function reorder(column) {
			const urls = [...column.querySelectorAll(":scope > ul > li")].map(cardURL);

			if (urls.some((url) => !url)) return toast("A card's page has no url to find it by.", "warning");

			const named = get$1(listing)?.position;
			const key = named || await choosePosition(urls);

			if (!key) return false;

			// Every page's value is checked first, so a listing never keeps a
			// property it couldn't use.
			const failed = (result) => {
				if (!result.error) return false;

				toast(result.message, result.error === "not-numeric" ? "warning" : "error");

				return true;
			};

			if (!named && failed(await command("editor-reorder", { key, urls, check: true }).catch((error) => ({ error: "failed", message: error.message })))) return false;

			// The listing is saved first, so the rebuild the pages' edits start
			// finds this page as it now is.
			if (!named) {
				setValue(writeListing({ ...get$1(listing), position: key }));
				await save();
			}

			const result = await command("editor-reorder", { key, urls }).catch((error) => ({ error: "failed", message: error.message }));

			if (failed(result)) return false;

			toast(result.written.length
				? `Renumbered ${key} on ${result.written.length} ${result.written.length === 1 ? "page" : "pages"}.`
				: `The order of ${key} is unchanged.`);

			return true;
		}

		async function choosePosition(urls) {
			const found = await command("editor-numbered", { urls }).catch(() => ({ keys: [] }));

			// Not a property Vowel reads (per Sam, Dec 9): `position` would
			// reorder the site's menus too.
			const keys = (found.keys ?? []).filter((key) => !app.expected.includes(key));

			return ask({
				kind: "position",
				keys,
				reserved: app.expected,
				count: urls.length
			});
		}

		function columnValue(column) {
			const data = column?.querySelector(":scope > p > data");

			return data?.hasAttribute("value") ? data.getAttribute("value") : null;
		}

		/**
		 * Where a listing's pages are, for a new one: a source path from the
		 * page's folder (`./notes/*`) or the project's root (`~/notes/*`), or
		 * a folder by its url (`/blog/*`).
		 */
		function listingFolder(pages) {
			const folder = pages.replace(/\/\*\*?$/, "");

			if (folder.startsWith("/")) return { parentURL: folder || "/" };
			if (folder.startsWith("~/") || folder === "~") return { folder: folder.slice(2) };

			const parts = [
				...currentFolder().split("/").filter(Boolean),
				...folder.split("/")
			];

			const resolved = parts.reduce(
				(path, part) => part === ".."
					? path.slice(0, -1)
					: part === "." || !part ? path : [...path, part],
				[]
			);

			return { folder: resolved.join("/") };
		}

		/** The property a board's columns are. */
		const columnKey = user_derived(() => get$1(listing)?.column || DEFAULT_COLUMN);

		/**
		 * Whether the columns are a property Vowel reads, as `status` is: a
		 * card moved there would change what Vowel does with its page (out of
		 * `published` is a draft, and gone), so the board doesn't set it.
		 * Tags are the exception: a list of the author's words.
		 */
		function reserved() {
			if (!app.expected.includes(get$1(columnKey)) || get$1(columnKey) === "tags") return false;

			toast(`${get$1(columnKey)} is Vowel's own property, so the board can't change it. Show another property in its columns, such as ${DEFAULT_COLUMN}.`, "warning");

			return true;
		}

		/** "New" in a board's column: a page in the listing's folder, in that column. */
		async function newInColumn(column) {
			const value = columnValue(column);

			if (value !== null && reserved()) return;

			const group = get$1(columnKey);

			const title = await ask({
				kind: "prompt",
				title: "New page",
				label: "Title",
				hint: value === null
					? `A page in ${get$1(listing).pages}, with no ${group}.`
					: `A page in ${get$1(listing).pages}, with ${group}: ${value}.`,
				value: ""
			});

			if (!title?.trim()) return;

			const properties = value === null
				? undefined
				: { [group]: group === "tags" ? [value] : value };

			const result = await command("editor-create", {
				...listingFolder(get$1(listing).pages),
				title: title.trim(),
				properties
			}).catch((error) => ({ error: "failed", message: error.message }));

			if (result.error) return toast(result.message, "error");

			toast(`Created ${result.path}. Its card shows once the site has rebuilt.`);
		}

		function board(element) {
			const columns = () => [...element.querySelectorAll("ul.view_kanban > li")];
			const cards = () => element.querySelectorAll("ul.view_kanban > li > ul > li");

			// Each column ends with "New", added to the build's markup and kept
			// out of the cards.
			const addButtons = () => columns().forEach((column) => {
				if (column.querySelector(":scope > .vowel-column-new")) return;

				const button = document.createElement("button");

				button.type = "button";
				button.className = "vowel-column-new vowel-button vowel-grey";
				button.innerHTML = `${ICONS.plus}New`;

				button.addEventListener("click", (event) => {
					event.preventDefault();
					event.stopPropagation();
					newInColumn(column);
				});

				column.append(button);
			});

			const prepare = () => {
				cards().forEach((card) => {
					card.draggable = true;
				});

				addButtons();
			};

			prepare();

			const observer = new MutationObserver(prepare);

			observer.observe(element, { childList: true, subtree: true });

			const ondragstart = (event) => {
				const card = event.target.closest?.("ul.view_kanban > li > ul > li");

				if (!card) return;

				event.stopPropagation();
				drag.card = card;
				drag.from = columnValue(card.closest("ul.view_kanban > li"));
				drag.index = [...card.parentNode.children].indexOf(card);
				event.dataTransfer.effectAllowed = "move";
				event.dataTransfer.setData("text/plain", card.querySelector("h1 a")?.textContent ?? "");
				card.classList.add("vowel-dragging");
			};

			const ondragover = (event) => {
				if (!drag.card) return;

				const column = event.target.closest?.("ul.view_kanban > li");

				if (!column) return;

				event.preventDefault();
				event.stopPropagation();
				columns().forEach((each) => each.classList.toggle("vowel-drop", each === column));
			};

			const ondragend = () => {
				drag.card?.classList.remove("vowel-dragging");
				columns().forEach((each) => each.classList.remove("vowel-drop"));
				drag.card = null;
			};

			const ondrop = async (event) => {
				const card = drag.card;
				const column = event.target.closest?.("ul.view_kanban > li");

				if (!card || !column) return;

				event.preventDefault();
				event.stopPropagation();

				const from = drag.from;
				const to = columnValue(column);
				const index = dropIndex(column, event.clientY);
				const moved = from !== to || index !== drag.index;
				const before = othersIn(column)[index];

				ondragend();

				if (!moved) return;

				const url = cardURL(card);

				if (!url) return toast("This card's page has no url to find it by.", "warning");

				// Moved now; the rebuild that follows shows it as the build has it.
				const list = column.querySelector(":scope > ul");

				const home = { parent: card.parentNode, next: card.nextSibling };

				if (before) before.before(card); else list?.append(card);

				if (from === to) {
					// Cancelled, the card goes back.
					if (await reorder(column) === false) home.parent.insertBefore(card, home.next);

					return;
				}

				if (reserved()) return home.parent.insertBefore(card, home.next);
				if (get$1(listing)?.position) await reorder(column);

				const group = get$1(columnKey);
				const result = await command("editor-regroup", { url, key: group, from, to }).catch((error) => ({ error: "failed", message: error.message }));

				if (result.error) toast(result.message, "error"); else toast(to === null
					? `Removed ${group} from ${result.path}.`
					: `Set ${group}: ${to} on ${result.path}.`);
			};

			const handlers = {
				dragstart: ondragstart,
				dragover: ondragover,
				dragend: ondragend,
				drop: ondrop
			};

			Object.entries(handlers).forEach(([type, handler]) => element.addEventListener(type, handler));

			return () => {
				observer.disconnect();
				Object.entries(handlers).forEach(([type, handler]) => element.removeEventListener(type, handler));
			};
		}

		Node$1($$anchor, {
			get path() {
				return $$props.path;
			},

			children: ($$anchor, $$slotProps) => {
				var fragment_1 = root_7$6();
				var node_1 = first_child(fragment_1);

				{
					let $0 = user_derived(() => LABELS[get$1(kind)] ?? "Embed");

					BlockBar(node_1, {
						get path() {
							return $$props.path;
						},

						get label() {
							return get$1($0);
						},

						children: ($$anchor, $$slotProps) => {
							var fragment_2 = root_3$a();
							var span = first_child(fragment_2);
							var text = only_child(span, true);
							var node_2 = sibling(span, 2);

							{
								var consequent = ($$anchor) => {
									var fragment_3 = root_1$e();
									var code = first_child(fragment_3);
									var text_1 = only_child(code, true);
									var span_1 = sibling(code, 2);

									each(span_1, 21, () => VIEWS, index, ($$anchor, option) => {
										var button_1 = root$o();
										let classes;
										var text_2 = only_child(button_1, true);

										template_effect(() => {
											set_attribute(button_1, 'aria-pressed', get$1(listing).view === get$1(option).id);
											classes = set_class(button_1, 1, 'svelte-1yf0bl5', null, classes, { on: get$1(listing).view === get$1(option).id });
											set_text(text_2, get$1(option).label);
										});

										delegated('mousedown', button_1, (event) => event.preventDefault());
										delegated('click', button_1, (event) => view(event, get$1(option).id));
										append($$anchor, button_1);
									});

									var button_2 = sibling(span_1, 2);

									template_effect(() => {
										set_attribute(code, 'title', get$1(node).value);
										set_text(text_1, get$1(node).value);
									});

									delegated('mousedown', button_2, (event) => event.preventDefault());
									delegated('click', button_2, configure);
									append($$anchor, fragment_3);
								};

								var alternate = ($$anchor) => {
									var input = root_2$c();

									template_effect(() => {
										set_attribute(input, 'aria-label', get$1(kind) === "preview" ? "Link" : "Page");
										set_value(input, get$1(node).value);
									});

									delegated('change', input, (event) => setValue(event.currentTarget.value.trim()));
									delegated('keydown', input, commit);
									append($$anchor, input);
								};

								if_block(node_2, ($$render) => {
									if (get$1(listing)) $$render(consequent); else $$render(alternate, -1);
								});
							}

							template_effect(() => set_text(text, LABELS[get$1(kind)] ?? "Embed"));
							append($$anchor, fragment_2);
						},
						$$slots: { default: true }
					});
				}

				var node_3 = sibling(node_1, 2);

				{
					let $0 = user_derived(() => [...$$props.path, "value"]);

					CustomProperty(node_3, {
						get path() {
							return get$1($0);
						},

						children: ($$anchor, $$slotProps) => {
							var div = root_6$7();
							let classes_1;
							var node_4 = child(div);

							{
								var consequent_1 = ($$anchor) => {
									var div_1 = root_4$8();

									html(div_1, () => get$1(html$1), true);
									attach(div_1, () => board);
									append($$anchor, div_1);
								};

								var alternate_1 = ($$anchor) => {
									var p = root_5$7();
									var text_3 = only_child(p, true);

									template_effect(() => set_text(text_3, get$1(kind) === "listing"
										? "The page list appears once the page is built."
										: "The card appears once the page is built."));

									append($$anchor, p);
								};

								if_block(node_4, ($$render) => {
									if (get$1(html$1)) $$render(consequent_1); else $$render(alternate_1, -1);
								});
							}
							template_effect(() => classes_1 = set_class(div, 1, 'vowel-embed svelte-1yf0bl5', null, classes_1, { stale: get$1(stale) }));
							append($$anchor, div);
						},
						$$slots: { default: true }
					});
				}

				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});

		pop();
	}

	delegate(['mousedown', 'click', 'change', 'keydown']);

	var root$n = from_html(`<strong> </strong>`);

	function Strong($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var strong = root$n();
		var text = only_child(strong, true);

		template_effect(() => {
			set_attribute(strong, 'id', get$1(node).id);
			set_attribute(strong, 'data-node-id', get$1(node).id);
			set_text(text, $$props.content);
		});

		append($$anchor, strong);
		pop();
	}

	var root$m = from_html(`<em> </em>`);

	function Emphasis($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var em = root$m();
		var text = only_child(em, true);

		template_effect(() => {
			set_attribute(em, 'id', get$1(node).id);
			set_attribute(em, 'data-node-id', get$1(node).id);
			set_text(text, $$props.content);
		});

		append($$anchor, em);
		pop();
	}

	var root$l = from_html(`<code> </code>`);

	function InlineCode($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var code = root$l();
		var text = only_child(code, true);

		template_effect(() => {
			set_attribute(code, 'id', get$1(node).id);
			set_attribute(code, 'data-node-id', get$1(node).id);
			set_text(text, $$props.content);
		});

		append($$anchor, code);
		pop();
	}

	var root$k = from_html(`<mark> </mark>`);

	function Highlight($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");

		// The path ends at the mark's node_id, so this is the id; the node
		// where Svedit resolves it.
		const value = user_derived(() => svedit.session.get($$props.path));

		const id = user_derived(() => typeof get$1(value) === "string" ? get$1(value) : get$1(value)?.id);
		var mark = root$k();
		var text = only_child(mark, true);

		template_effect(() => {
			set_attribute(mark, 'id', get$1(id));
			set_attribute(mark, 'data-node-id', get$1(id));
			set_text(text, $$props.content);
		});

		append($$anchor, mark);
		pop();
	}

	var root$j = from_html(`<del> </del>`);

	function Strikethrough($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");

		// The path ends at the mark's node_id, so this is the id; the node
		// where Svedit resolves it.
		const value = user_derived(() => svedit.session.get($$props.path));

		const id = user_derived(() => typeof get$1(value) === "string" ? get$1(value) : get$1(value)?.id);
		var del = root$j();
		var text = only_child(del, true);

		template_effect(() => {
			set_attribute(del, 'id', get$1(id));
			set_attribute(del, 'data-node-id', get$1(id));
			set_text(text, $$props.content);
		});

		append($$anchor, del);
		pop();
	}

	var root$i = from_html(`<span class="vowel-link"> </span>`);
	var root_1$d = from_html(`<a> </a>`);

	function Link($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var fragment = comment();
		var node_1 = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var span = root$i();
				var text = only_child(span, true);

				template_effect(() => {
					set_attribute(span, 'data-node-id', get$1(node).id);
					set_attribute(span, 'data-href', get$1(node).href);
					set_attribute(span, 'title', get$1(node).href);
					set_text(text, $$props.content);
				});

				append($$anchor, span);
			};

			var alternate = ($$anchor) => {
				var a = root_1$d();
				var text_1 = only_child(a, true);

				template_effect(() => {
					set_attribute(a, 'id', get$1(node).id);
					set_attribute(a, 'data-node-id', get$1(node).id);
					set_attribute(a, 'href', get$1(node).href);
					set_text(text_1, $$props.content);
				});

				append($$anchor, a);
			};

			if_block(node_1, ($$render) => {
				if (svedit.editable) $$render(consequent); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	var root$h = from_html(`<span> </span>`);

	function Wikilink($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		const href = user_derived(() => hrefOfNote(get$1(node).target));
		var span = root$h();
		let classes;
		var text = only_child(span, true);

		template_effect(() => {
			classes = set_class(span, 1, 'vowel-wikilink', null, classes, { unresolved: !get$1(href) });
			set_attribute(span, 'data-node-id', get$1(node).id);
			set_attribute(span, 'data-target', get$1(node).target);
			set_attribute(span, 'data-href', get$1(href));

			set_attribute(span, 'title', get$1(href)
				? `${get$1(node).target} · ⌘-click to open`
				: `${get$1(node).target} doesn't exist yet · ⌘-click to create it`);

			set_text(text, $$props.content);
		});

		append($$anchor, span);
		pop();
	}

	var root$g = from_html(`<span class="vowel-hashtag" title="⌘-click to open the tag's page"> </span>`);

	function Hashtag($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var span = root$g();
		var text = only_child(span, true);

		template_effect(
			($0) => {
				set_attribute(span, 'data-node-id', get$1(node).id);
				set_attribute(span, 'data-href', $0);
				set_text(text, $$props.content);
			},
			[() => hrefOfTag($$props.content)]
		);

		append($$anchor, span);
		pop();
	}

	var root$f = from_html(`<sup class="vowel-footnote"> </sup>`);

	function Footnote($$anchor, $$props) {
		push($$props, true);

		const svedit = getContext("svedit");
		const node = user_derived(() => svedit.session.get($$props.path));
		var sup = root$f();
		var text = only_child(sup, true);

		template_effect(() => {
			set_attribute(sup, 'id', get$1(node).id);
			set_attribute(sup, 'data-node-id', get$1(node).id);
			set_text(text, $$props.content);
		});

		append($$anchor, sup);
		pop();
	}

	function caretIn(session) {
	  const selection = session.selection;
	  if (selection?.type !== "text") return null
	  const ownerPath = selection.path.slice(0, -1);
	  const node = session.get(ownerPath);
	  return { selection, node, ownerPath, collapsed: selection.anchor_offset === selection.focus_offset }
	}
	class CodeNewLine extends Command {
	  is_enabled() {
	    const caret = caretIn(this.context.session);
	    return Boolean(this.context.editable && caret?.node?.type === "code_block")
	  }
	  execute() {
	    this.context.session.apply(this.context.session.tr.insert_text("\n"));
	  }
	}
	class ListEnter extends Command {
	  is_enabled() {
	    const caret = caretIn(this.context.session);
	    return Boolean(this.context.editable && caret?.collapsed && caret.node?.type === "list_item")
	  }
	  execute() {
	    const session = this.context.session;
	    const { node, ownerPath, selection } = caretIn(session);
	    const itemIndex = ownerPath.at(-1);
	    const listPath = ownerPath.slice(0, -2);
	    const list = session.get(listPath);
	    if (!node.content.content) {
	      if (node.indent > 0) {
	        const tr = session.tr;
	        tr.set([...ownerPath, "indent"], node.indent - 1);
	        session.apply(tr);
	        return
	      }
	      const arrayPath = listPath.slice(0, -1);
	      const listIndex = listPath.at(-1);
	      const before = list.items.nodes.slice(0, itemIndex);
	      const after = list.items.nodes.slice(itemIndex + 1);
	      const created = {};
	      const paragraphId = generateId();
	      created[paragraphId] = { id: paragraphId, type: "paragraph", content: emptyText() };
	      const ids = [];
	      if (before.length) {
	        const id = generateId();
	        created[id] = { ...list, id, items: { nodes: before, marks: [], annotations: [] } };
	        ids.push(id);
	      }
	      ids.push(paragraphId);
	      if (after.length) {
	        const id = generateId();
	        created[id] = { ...list, id, start: 1, items: { nodes: after, marks: [], annotations: [] } };
	        ids.push(id);
	      }
	      const tr = session.tr;
	      replaceBlock(tr, arrayPath, listIndex, created, ids);
	      caretAt(tr, [...arrayPath, listIndex + (before.length ? 1 : 0), "content"], 0);
	      session.apply(tr);
	      return
	    }
	    const offset = selection.anchor_offset;
	    const text = node.content.content;
	    const keep = { ...node.content, content: text.slice(0, offset), marks: node.content.marks.filter(mark => mark.end_offset <= offset) };
	    const moved = node.content.marks
	      .filter(mark => mark.start_offset >= offset)
	      .map(mark => ({ ...mark, start_offset: mark.start_offset - offset, end_offset: mark.end_offset - offset }));
	    const id = generateId();
	    const tr = session.tr;
	    tr.set([...ownerPath, "content"], keep);
	    insertBlocks(tr, [...listPath, "items"], itemIndex, { [id]: { id, type: "list_item", indent: node.indent, task: Boolean(node.task), checked: false, content: { ...emptyText(), content: text.slice(offset), marks: moved } } }, [id]);
	    caretAt(tr, [...listPath, "items", itemIndex + 1, "content"], 0);
	    session.apply(tr);
	  }
	}
	class Indent extends Command {
	  constructor(direction, context) {
	    super(context);
	    this.direction = direction;
	  }
	  is_enabled() {
	    const caret = caretIn(this.context.session);
	    return Boolean(this.context.editable && caret?.node?.type === "list_item")
	  }
	  execute() {
	    const session = this.context.session;
	    const { node, ownerPath } = caretIn(session);
	    const itemIndex = ownerPath.at(-1);
	    const list = session.get(ownerPath.slice(0, -2));
	    const previous = itemIndex > 0 ? session.get(list.items.nodes[itemIndex - 1]) : null;
	    const most = previous ? previous.indent + 1 : 0;
	    const indent = Math.max(0, Math.min(most, node.indent + this.direction));
	    if (indent === node.indent) return
	    const tr = session.tr;
	    tr.set([...ownerPath, "indent"], indent);
	    session.apply(tr);
	  }
	}
	class BackspaceAtStart extends Command {
	  is_enabled() {
	    const caret = caretIn(this.context.session);
	    if (!this.context.editable || !caret?.collapsed || caret.selection.anchor_offset !== 0) return false
	    return ["heading", "list_item"].includes(caret.node?.type)
	  }
	  execute() {
	    const session = this.context.session;
	    const { node, ownerPath } = caretIn(session);
	    const tr = session.tr;
	    if (node.type === "list_item" && node.indent > 0) {
	      tr.set([...ownerPath, "indent"], node.indent - 1);
	      session.apply(tr);
	      return
	    }
	    if (node.type === "heading") {
	      const id = generateId();
	      const arrayPath = ownerPath.slice(0, -1);
	      const index = ownerPath.at(-1);
	      replaceBlock(tr, arrayPath, index, { [id]: { id, type: "paragraph", content: node.content } }, [id]);
	      caretAt(tr, [...arrayPath, index, "content"], 0);
	      session.apply(tr);
	      return
	    }
	    const itemIndex = ownerPath.at(-1);
	    const listPath = ownerPath.slice(0, -2);
	    const list = session.get(listPath);
	    const arrayPath = listPath.slice(0, -1);
	    const listIndex = listPath.at(-1);
	    const before = list.items.nodes.slice(0, itemIndex);
	    const after = list.items.nodes.slice(itemIndex + 1);
	    const created = {};
	    const ids = [];
	    if (before.length) {
	      const listId = generateId();
	      created[listId] = { ...list, id: listId, items: { nodes: before, marks: [], annotations: [] } };
	      ids.push(listId);
	    }
	    const paragraphId = generateId();
	    created[paragraphId] = { id: paragraphId, type: "paragraph", content: node.content };
	    ids.push(paragraphId);
	    if (after.length) {
	      const listId = generateId();
	      created[listId] = { ...list, id: listId, start: 1, items: { nodes: after, marks: [], annotations: [] } };
	      ids.push(listId);
	    }
	    replaceBlock(tr, arrayPath, listIndex, created, ids);
	    caretAt(tr, [...arrayPath, listIndex + (before.length ? 1 : 0), "content"], 0);
	    session.apply(tr);
	  }
	}
	class DeleteEmptyContainer extends Command {
	  container() {
	    const caret = caretIn(this.context.session);
	    if (!this.context.editable || !caret?.collapsed || caret.selection.anchor_offset !== 0) return null
	    const session = this.context.session;
	    const inTitle = caret.node?.type === "alert" && caret.selection.path.at(-1) === "title";
	    const path = inTitle ? caret.ownerPath : caret.ownerPath.slice(0, -2);
	    const container = session.get(path);
	    if (!["alert", "blockquote"].includes(container?.type) || path.length !== 3) return null
	    const lines = container.body.nodes.map(id => session.get(id));
	    const empty = lines.length <= 1 && lines.every(line => line.type === "paragraph" && !line.content.content);
	    if (!empty || container.title?.content) return null
	    return path
	  }
	  is_enabled() {
	    return Boolean(this.container())
	  }
	  execute() {
	    const session = this.context.session;
	    const path = this.container();
	    const tr = session.tr;
	    const id = generateId();
	    replaceBlock(tr, path.slice(0, -1), path.at(-1), { [id]: { id, type: "paragraph", content: { content: "", marks: [], annotations: [] } } }, [id]);
	    caretAt(tr, [...path, "content"], 0);
	    session.apply(tr);
	  }
	}
	class Move extends Command {
	  constructor(direction, context) {
	    super(context);
	    this.direction = direction;
	  }
	  is_enabled() {
	    return Boolean(this.context.editable && topIndex(this.context.session.selection) !== null)
	  }
	  execute() {
	    const session = this.context.session;
	    moveBlock(session, { arrayPath: [session.doc.document_id, "body"], index: topIndex(session.selection) }, this.direction);
	  }
	}
	class EditLink extends Command {
	  is_enabled() {
	    const selection = this.context.session.selection;
	    return Boolean(this.context.editable && selection?.type === "text")
	  }
	  execute() {
	    window.dispatchEvent(new CustomEvent("vowel-edit-link"));
	  }
	}
	function createSession(doc, hooks) {
	  const config = {
	    generate_id: () => generateId(),
	    system_components: { overlays: Overlays },
	    node_components: {
	      page: Page,
	      paragraph: Paragraph,
	      heading: Heading,
	      list: List,
	      list_item: ListItem,
	      blockquote: Blockquote,
	      alert: Alert,
	      code_block: CodeBlock,
	      thematic_break: ThematicBreak,
	      image: Image,
	      raw: Raw,
	      table: Table,
	      embed: Embed,
	      strong: Strong,
	      emphasis: Emphasis,
	      inline_code: InlineCode,
	      highlight: Highlight,
	      strikethrough: Strikethrough,
	      link: Link,
	      wikilink: Wikilink,
	      hashtag: Hashtag,
	      footnote: Footnote
	    },
	    handle_media_paste: (_session, media) => {
	      hooks.onMedia(media.map(item => item.blob));
	      return null
	    },
	    create_commands_and_keymap: (context) => {
	      const commands = {
	        select_all: new SelectAllCommand(context),
	        insert_default_node: new InsertDefaultNodeCommand(context),
	        add_new_line: new AddNewLineCommand(context),
	        break_text_node: new BreakTextNodeCommand(context),
	        code_new_line: new CodeNewLine(context),
	        list_enter: new ListEnter(context),
	        indent: new Indent(1, context),
	        outdent: new Indent(-1, context),
	        backspace_at_start: new BackspaceAtStart(context),
	        delete_empty_container: new DeleteEmptyContainer(context),
	        move_up: new Move(-1, context),
	        move_down: new Move(1, context),
	        undo: new UndoCommand(context),
	        redo: new RedoCommand(context),
	        select_parent: new SelectParentCommand(context),
	        toggle_strong: new ToggleMarkCommand("strong", context),
	        toggle_emphasis: new ToggleMarkCommand("emphasis", context),
	        toggle_inline_code: new ToggleMarkCommand("inline_code", context),
	        toggle_highlight: new ToggleMarkCommand("highlight", context),
	        toggle_strikethrough: new ToggleMarkCommand("strikethrough", context),
	        edit_link: new EditLink(context)
	      };
	      const keymap = define_keymap({
	        "meta+a,ctrl+a": [commands.select_all],
	        enter: [commands.code_new_line, commands.list_enter, commands.break_text_node, commands.insert_default_node],
	        "shift+enter": [commands.add_new_line, commands.insert_default_node],
	        tab: [commands.indent],
	        "shift+tab": [commands.outdent],
	        backspace: [commands.delete_empty_container, commands.backspace_at_start],
	        "alt+shift+arrowup": [commands.move_up],
	        "alt+shift+arrowdown": [commands.move_down],
	        "meta+z,ctrl+z": [commands.undo],
	        "meta+shift+z,ctrl+shift+z,ctrl+y": [commands.redo],
	        escape: [commands.select_parent],
	        "meta+b,ctrl+b": [commands.toggle_strong],
	        "meta+i,ctrl+i": [commands.toggle_emphasis],
	        "meta+e,ctrl+e": [commands.toggle_inline_code],
	        "meta+shift+h,ctrl+shift+h": [commands.toggle_highlight],
	        "meta+shift+x,ctrl+shift+x": [commands.toggle_strikethrough],
	        "meta+k,ctrl+k": [commands.edit_link]
	      });
	      return { commands, keymap }
	    },
	    inserters: {
	      paragraph(tr, content = emptyText()) {
	        const id = generateId();
	        tr.create({ id, type: "paragraph", content });
	        tr.insert_nodes([id]);
	        tr.set_selection({ type: "text", path: [...tr.selection.path, tr.selection.focus_offset - 1, "content"], anchor_offset: 0, focus_offset: 0 });
	      },
	      list_item(tr, content = emptyText()) {
	        const id = generateId();
	        tr.create({ id, type: "list_item", content, indent: 0, task: false, checked: false });
	        tr.insert_nodes([id]);
	        tr.set_selection({ type: "text", path: [...tr.selection.path, tr.selection.focus_offset - 1, "content"], anchor_offset: 0, focus_offset: 0 });
	      }
	    }
	  };
	  return new Session(schema, doc, config)
	}

	const MODE_KEY = "vowel-editor-mode";
	const app = proxy({
		mode: localStorage.getItem(MODE_KEY) === "read" ? "read" : "edit",
		path: null,
		generated: false,
		missing: false,
		hash: null,
		session: null,
		version: 0,
		title: { value: "", original: "", source: "filename" },
		data: {},
		expected: [],
		statuses: ["published", "draft", "hidden", "deleted"],
		yamlError: null,
		edits: { set: {}, unset: [] },
		natural: [],
		notes: [],
		status: "saved",
		message: "",
		connected: true,
		paused: false,
		savedAt: null
	});
	let savedDoc = state(null);
	const base = new Map();
	const placement = { footnotes: null };
	let built = null;
	function renderDiagram(id, element) {
		if (element?.matches("figure.diagram")) rendered.set(id, element.innerHTML);
	}
	function fingerprintOf(id, nodes) {
		const node = nodes[id];
		return node?.type === "raw" ? `raw:${node.markdown}` : fingerprint(id, nodes);
	}
	const MDAST_TYPE = {
		paragraph: "paragraph",
		heading: "heading",
		list: "list",
		blockquote: "blockquote",
		alert: "blockquote",
		code_block: "code",
		thematic_break: "thematicBreak",
		image: "paragraph",
		table: "table",
		embed: "paragraph",
		raw: "paragraph"
	};
	function pageFolder() {
		const path = app.path ?? "";
		return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
	}
	function sideBlocks(opened) {
		const natural = opened.blocks.filter((block) => block.role === "natural").map((block) => ({
			key: block.key,
			text: block.text,
			natural: block.natural,
			markdown: block.text,
			deleted: false
		}));
		const notes = opened.blocks.filter((block) => block.role === "note").map((block) => ({
			key: block.key,
			text: block.text,
			type: block.type,
			markdown: block.text,
			deleted: false
		}));
		return { natural, notes };
	}
	function applyOpened(opened, content) {
		app.hash = opened.hash;
		app.data = opened.frontmatter.data ?? {};
		app.yamlError = opened.frontmatter.error;
		if (opened.expected) app.expected = opened.expected;
		if (opened.statuses) app.statuses = opened.statuses;
		app.edits = { set: {}, unset: [] };
		const heading = document.querySelector("main > h1");
		const titleValue = opened.title.value ?? heading?.textContent?.trim() ?? "";
		app.title = {
			value: titleValue,
			original: titleValue,
			source: opened.title.source
		};
		if (heading && heading.textContent !== titleValue) heading.textContent = titleValue;
		Object.assign(app, sideBlocks(opened));
		collectInternalLinks(content);
		const body = opened.blocks.filter((block) => block.role === "body");
		const elements = renderedBlocks(content);
		const matched = align(body.map((block) => ({ plain: block.plain, type: block.type })), elements);
		const hints = new Map(body.map((block, index) => [
			block.key,
			{
				embed: block.type === "paragraph" && rendersAsEmbed(matched[index])
			}
		]));
		const { doc, keys } = buildDocument(body, hints);
		const page = doc.nodes[doc.document_id];
		if (!page.body.nodes.length) {
			const id = generateId();
			doc.nodes[id] = { id, type: "paragraph", content: emptyText() };
			page.body.nodes.push(id);
		}
		base.clear();
		rendered.clear();
		page.body.nodes.forEach((id) => {
			const key = keys.get(id);
			if (!key) return;
			const index = body.findIndex((block) => block.key === key);
			base.set(id, {
				key,
				text: body[index].text,
				fp: fingerprintOf(id, doc.nodes)
			});
			const element = matched[index];
			const type = doc.nodes[id].type;
			if (element && (type === "raw" || type === "embed" || type === "image" && element.querySelector("img, picture"))) rendered.set(id, element.outerHTML);
			if (type === "code_block") renderDiagram(id, element);
		});
		app.session = createSession(doc, { onMedia: (files) => uploadImages(files) });
		set(savedDoc, app.session.doc);
		app.version++;
		app.status = "saved";
		app.paused = false;
	}
	async function open() {
		const source = getSource();
		app.path = source.path;
		if (!app.path) {
			app.generated = true;
			return false;
		}
		const opened = await command("editor-open", { path: app.path });
		if (opened.missing) {
			app.missing = true;
			return false;
		}
		built = document.getElementById("content");
		applyOpened(opened, built);
		watch();
		return true;
	}
	async function reload() {
		const opened = await command("editor-open", { path: app.path });
		if (opened.missing) {
			app.missing = true;
			return;
		}
		applyOpened(opened, built);
	}
	function dirtyState() {
		const session = app.session;
		if (!session) return false;
		const edits = app.edits;
		return session.doc !== get$1(savedDoc) || app.title.value !== app.title.original || Object.keys(edits.set).length > 0 || edits.unset.length > 0 || [...app.natural, ...app.notes].some((entry) => entry.deleted || entry.markdown !== entry.text);
	}
	const saving = { promise: null, again: false };
	function save(options = {}) {
		if (saving.promise) {
			saving.again = true;
			return saving.promise;
		}
		saving.promise = run(options).finally(() => {
			saving.promise = null;
			if (saving.again) {
				saving.again = false;
				if (dirtyState() && !app.paused) save();
			}
		});
		return saving.promise;
	}
	async function run({ force = false } = {}) {
		const session = app.session;
		if (!session || !app.path) return;
		const doc = session.doc;
		const nodes = doc.nodes;
		const top = nodes[doc.document_id].body.nodes;
		const sent = top.filter((id) => base.has(id) || nodes[id].type !== "paragraph" || nodes[id].content.content.trim());
		const fingerprints = sent.map((id) => fingerprintOf(id, nodes));
		const blocks = sent.map((id, index) => {
			const known = base.get(id);
			if (known && fingerprints[index] === known.fp) return { key: known.key };
			const node = nodes[id];
			const content = node.type === "raw"
				? { markdown: node.markdown }
				: { mdast: toMdast(id, nodes) };
			return known ? { key: known.key, ...content } : content;
		});
		const sentSide = [...app.natural, ...app.notes].map((entry) => ({ ...entry }));
		const patches = sentSide.filter((entry) => !entry.added && (entry.deleted || entry.markdown !== entry.text)).map((entry) => ({
			key: entry.key,
			text: entry.text,
			...entry.deleted ? { delete: true } : { markdown: entry.markdown }
		}));
		const append = sentSide.filter((entry) => entry.added && !entry.deleted).map((entry) => entry.markdown);
		const title = app.title.value !== app.title.original ? app.title.value : undefined;
		const edits = snapshot(app.edits);
		const touchesProperties = Object.keys(edits.set).length || edits.unset.length;
		const bodyChanged = blocks.some((block) => !block.key || block.mdast || typeof block.markdown === "string") || sent.length !== base.size;
		if (!bodyChanged && !patches.length && !append.length && title === undefined && !touchesProperties) {
			set(savedDoc, doc);
			app.status = "saved";
			return;
		}
		app.status = "saving";
		const payload = {
			path: app.path,
			hash: app.hash,
			base: [...base.values()].map(({ key, text }) => ({ key, text })),
			blocks,
			patches,
			append,
			title,
			properties: touchesProperties ? edits : undefined,
			force
		};
		let result;
		try {
			result = await command("editor-save", payload);
		} catch(error) {
			app.status = "error";
			app.message = error.message;
			return;
		}
		if (result.error === "conflict") return resolveConflict(result);
		if (result.error) {
			app.status = "error";
			app.message = result.message;
			app.paused = true;
			toast(result.message, "error");
			return;
		}
		const opened = result.opened;
		const bodyBlocks = new Map(opened.blocks.filter((block) => block.role === "body").map((block) => [block.key, block]));
		const lost = result.keys.some((key) => key === null || !bodyBlocks.has(key));
		if (result.merged || lost) {
			if (session.doc === doc) {
				applyOpened(opened, built);
				if (result.merged) toast("Saved, with the changes made to this file on disk.");
				app.savedAt = Date.now();
				return;
			}
		}
		base.clear();
		sent.forEach((id, index) => {
			const key = result.keys[index];
			const block = bodyBlocks.get(key);
			if (block) base.set(id, { key, text: block.text, fp: fingerprints[index] });
		});
		app.hash = opened.hash;
		set(savedDoc, doc);
		app.data = opened.frontmatter.data ?? {};
		app.yamlError = opened.frontmatter.error;
		if (opened.expected) app.expected = opened.expected;
		if (opened.statuses) app.statuses = opened.statuses;
		const setNow = Object.fromEntries(Object.entries(app.edits.set).filter(([key, value]) => JSON.stringify(edits.set[key]) !== JSON.stringify(value)));
		app.edits = {
			set: setNow,
			unset: app.edits.unset.filter((key) => !edits.unset.includes(key))
		};
		if (title !== undefined) app.title.original = title;
		const side = sideBlocks(opened);
		const keep = (list, fresh) => fresh.map((entry) => {
			const local = list.find((item) => item.key === entry.key || item.text === entry.text);
			const before = local && sentSide.find((item) => item.key === local.key);
			return local && before && local.markdown !== before.markdown ? { ...entry, markdown: local.markdown } : entry;
		});
		app.natural = keep(app.natural, side.natural);
		app.notes = keep(app.notes, side.notes);
		app.savedAt = Date.now();
		app.status = dirtyState() ? "dirty" : "saved";
	}
	async function resolveConflict(result) {
		app.status = "conflict";
		app.paused = true;
		const choice = await ask({
			kind: "conflict",
			message: result.message,
			conflicts: result.conflicts
		});
		if (choice === "overwrite") {
			app.paused = false;
			await run({ force: true });
			return;
		}
		if (choice === "reload") {
			await reload();
			toast("Reloaded from disk. Your unsaved changes were discarded.");
		}
	}
	function watch() {
		effect_root(() => {
			user_effect(() => {
				const dirty = dirtyState();
				document.documentElement.dataset.vowelDirty = String(dirty);
				if (!dirty) return;
				if (app.status === "saved") app.status = "dirty";
				if (app.paused || !app.connected) return;
				const timer = setTimeout(() => save(), 900);
				return () => clearTimeout(timer);
			});
		});
		onConnection((connected) => {
			app.connected = connected;
			if (!connected) app.status = "offline";
		});
		window.addEventListener("beforeunload", (event) => {
			if (!dirtyState()) return;
			save();
			event.preventDefault();
		});
		onPageTarget((next) => refreshRendered(next));
	}
	async function sha1(text) {
		const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
		return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
	}
	async function refreshRendered(next) {
		const session = app.session;
		if (!session) return;
		const content = next.getElementById("content");
		if (content) built = content;
		collectInternalLinks(content);
		const nodes = session.doc.nodes;
		const top = nodes[session.doc.document_id].body.nodes;
		const matched = align(top.map((id) => ({ plain: plainOf(id, nodes), type: MDAST_TYPE[nodes[id].type] })), renderedBlocks(content));
		top.forEach((id, index) => {
			const element = matched[index];
			const type = nodes[id].type;
			if (!element) return;
			if (type === "raw" || type === "embed" || type === "image" && element.querySelector("picture, img")) rendered.set(id, element.outerHTML);
			if (type === "code_block") renderDiagram(id, element);
		});
		const live = document.querySelector("main");
		const pushed = next.querySelector("main");
		for (const selector of [
			":scope > nav[aria-label=Contents]",
			":scope > nav[aria-label=Breadcrumbs]",
			":scope > section#backlinks",
			":scope > section#interactions"
		]) {
			const fresh = pushed?.querySelector(selector);
			const current = live?.querySelector(selector);
			if (fresh && current) current.replaceWith(document.importNode(fresh, true));
		}
		const footnotes = content?.querySelector(":scope > section[aria-label=Footnotes]");
		const liveFootnotes = document.querySelector("main > section[aria-label=Footnotes]");
		if (footnotes && liveFootnotes) liveFootnotes.replaceWith(document.importNode(footnotes, true)); else if (footnotes) placement.footnotes?.after(document.importNode(footnotes, true)); else liveFootnotes?.remove();
		const markdown = getSource().markdown;
		if (typeof markdown !== "string" || saving.promise) return;
		const hash = await sha1(markdown);
		if (hash === app.hash) return;
		if (dirtyState()) {
			toast("This file changed on disk. Your edits will be merged into it when they save.", "warning");
			return;
		}
		const opened = await command("editor-open", { path: app.path });
		if (opened.missing || opened.hash === app.hash) return;
		applyOpened(opened, content);
		toast("Updated with changes made on disk.");
	}
	async function setMode(mode) {
		if (mode === app.mode) return;
		await save().catch(() => {});
		localStorage.setItem(MODE_KEY, mode);
		sessionStorage.setItem("vowel-scroll", String(window.scrollY));
		location.reload();
	}
	async function uploadImages(files) {
		const session = app.session;
		if (!session) return;
		const images = files.filter((file) => file.type.startsWith("image/"));
		if (images.length < files.length) toast("Only images can be dropped into a page.", "warning");
		for (const file of images) {
			const name = file.name || `image.${file.type.split("/")[1] || "png"}`;
			const data = await toBase64(file);
			let result;
			try {
				result = await command("editor-upload", { folder: pageFolder(), name, data });
			} catch(error) {
				toast(`Couldn't upload ${name}: ${error.message}`, "error");
				continue;
			}
			const id = generateId();
			const arrayPath = [session.doc.document_id, "body"];
			const index = topIndex(session.selection) ?? session.get(arrayPath).nodes.length - 1;
			const tr = session.tr;
			insertBlocks(
				tr,
				arrayPath,
				index,
				{
					[id]: { id, type: "image", url: result.name, alt: "", caption: "" }
				},
				[id]
			);
			caretAt(tr, null, 0, [...arrayPath, index + 1]);
			session.apply(tr);
			rendered.set(id, `<img src="${URL.createObjectURL(file)}" alt="">`);
		}
	}
	function toBase64(file) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
			reader.onerror = () => reject(reader.error);
			reader.readAsDataURL(file);
		});
	}

	const FOOTNOTE = /^\[\^([^\]]+)\]:[ \t]?/;
	const REFERENCE = /^\[([^\]]+)\]:[ \t]?/;
	function noteParts(markdown) {
	  const footnote = markdown.match(FOOTNOTE);
	  const match = footnote ?? markdown.match(REFERENCE);
	  if (!match) return { kind: "link", label: "", body: markdown }
	  const body = markdown.slice(match[0].length).replace(/\n {4}/g, "\n");
	  return { kind: footnote ? "footnote" : "link", label: match[1], body }
	}
	function noteMarkdown({ kind, label }, body) {
	  if (kind === "footnote") return `[^${label}]: ${body.replace(/\n/g, "\n    ")}`
	  return `[${label}]: ${body}`
	}
	function footnotes() {
	  return app.notes
	    .filter(note => !note.deleted)
	    .map(note => noteParts(note.markdown))
	    .filter(parts => parts.kind === "footnote")
	}
	function addFootnote(label) {
	  app.notes = [...app.notes, { key: null, id: crypto.randomUUID(), text: "", markdown: `[^${label}]: `, added: true }];
	}

	const lists = new Map();
	const pageHeadings = new Map();
	onSiteChange(() => {
	  lists.clear();
	  pageHeadings.clear();
	});
	function linkList(trigger, page) {
	  const key = `${trigger} ${page ?? ""}`;
	  if (!lists.has(key)) {
	    lists.set(key, command("editor-links", { page, for: trigger })
	      .then(result => result.links)
	      .catch(() => {
	        lists.delete(key);
	        return []
	      }));
	  }
	  return lists.get(key)
	}
	function headingList(entry) {
	  const key = entry.file ?? entry.url;
	  if (!pageHeadings.has(key)) {
	    pageHeadings.set(key, command("editor-headings", entry.file ? { file: entry.file } : { url: entry.url })
	      .then(result => result.headings)
	      .catch(() => {
	        pageHeadings.delete(key);
	        return []
	      }));
	  }
	  return pageHeadings.get(key)
	}
	const KIND_ORDER = { page: 0, generated: 1, file: 2 };
	const haystack = (entry) => [entry.name, entry.folder, entry.url, entry.file].filter(Boolean).join(" ").toLowerCase();
	function rankLinks(entries, query, limit = 8) {
	  const text = query.trim().toLowerCase();
	  const matching = text ? entries.filter(entry => haystack(entry).includes(text)) : entries;
	  const starts = (entry) => Number(!entry.name.toLowerCase().startsWith(text));
	  return [...matching]
	    .sort((a, b) => (
	      starts(a) - starts(b)
	      || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
	      || a.name.length - b.name.length
	      || a.name.localeCompare(b.name)
	    ))
	    .slice(0, limit)
	}
	function sectionOf(entries, query) {
	  if (!query.includes("#")) return null
	  const [before, ...rest] = query.split("#");
	  const typed = before.trim();
	  const named = entries.find(entry => entry.url === typed || entry.name.toLowerCase() === typed.toLowerCase());
	  const page = named ?? rankLinks(entries, typed, 1)[0];
	  return page ? { page, query: rest.join("#") } : null
	}
	function headingItems(headings, query, limit = 8) {
	  const text = query.trim().toLowerCase();
	  return headings
	    .filter(heading => !text || heading.text.toLowerCase().includes(text))
	    .slice(0, limit)
	    .map(heading => ({ id: heading.anchor, kind: "generated", name: heading.text, where: "", heading }))
	}
	function linkItem(entry) {
	  const beside = entry.folder || entry.url || "";
	  return {
	    id: entry.file ?? entry.url,
	    kind: entry.kind,
	    name: entry.name,
	    where: beside === entry.name ? "" : beside,
	    entry
	  }
	}

	async function chooseKind(session, place, kind) {
	  if (kind === "image") {
	    const image = await askImage({ url: "", alt: "", caption: "" });
	    if (!image) return
	    turnInto(session, place, "image", image);
	    const node = session.get([...place.arrayPath, place.index]);
	    if (image.preview && node) rendered.set(node.id, `<img src="${image.preview}" alt="">`);
	    return
	  }
	  if (kind === "listing" || kind === "board") {
	    const value = await ask({ kind: "listing", value: kind === "board" ? "./*?view=kanban" : "./*" });
	    if (!value) return
	    turnInto(session, place, kind, { value });
	    return
	  }
	  if (kind === "page") {
	    const title = await ask({ kind: "prompt", title: "New page", label: "Title", value: "", confirm: "Create" });
	    if (!title?.trim()) return
	    const url = await createSubpage(title.trim());
	    if (!url) return
	    turnInto(session, place, "card", { value: url });
	    return
	  }
	  if (kind === "card") {
	    const url = await pickPage();
	    if (!url) return
	    turnInto(session, place, "card", { value: url });
	    return
	  }
	  if (kind === "preview") {
	    const value = await ask(EMBED_PROMPTS[kind](""));
	    if (!value?.trim()) return
	    turnInto(session, place, kind, { value: value.trim() });
	    return
	  }
	  if (kind === "markdown") {
	    turnInto(session, place, "markdown", { markdown: "" });
	    const node = session.get([...place.arrayPath, place.index]);
	    if (node) await editRaw(session, [...place.arrayPath, place.index]);
	    return
	  }
	  turnInto(session, place, kind);
	}
	const EMBED_PROMPTS = {
	  card: (value) => ({
	    kind: "prompt",
	    title: "Page card",
	    label: "Which page?",
	    value: value || "./",
	    hint: "A page's file from this one (./post.md, ../about.md), from the project's root (~/blog/post.md), or its url (/blog/post).",
	    confirm: "Apply"
	  }),
	  preview: (value) => ({
	    kind: "prompt",
	    title: "Link preview",
	    label: "Link",
	    value: value || "https://",
	    hint: "A page on another site. Its title, description and image are fetched when the page is built.",
	    confirm: "Apply"
	  })
	};
	async function editEmbed(session, path) {
	  const node = session.get(path);
	  if (!node) return
	  const kind = embedKind(node.value);
	  const value = kind === "listing"
	    ? await ask({ kind: "listing", value: node.value })
	    : await ask(EMBED_PROMPTS[kind === "preview" ? "preview" : "card"](node.value));
	  if (!value?.trim() || value.trim() === node.value) return
	  const tr = session.tr;
	  tr.set([...path, "value"], value.trim());
	  session.apply(tr);
	}
	async function pickPage() {
	  const pages = await linkList("url", app.path);
	  const answer = await ask({ kind: "pagePreview", value: "", pages: pages.map(page => ({ name: page.name, url: page.url, path: page.file ?? page.url })) });
	  if (!answer) return null
	  if (answer.url) return answer.url
	  return createSubpage(answer.create)
	}
	async function createSubpage(title) {
	  const payload = location.pathname === "/" ? { folder: "", title } : { parentURL: location.pathname, title };
	  const result = await command("editor-create", payload).catch(error => ({ error: "failed", message: error.message }));
	  if (result.error) {
	    toast(result.message, "error");
	    return null
	  }
	  toast(`Created ${result.path}. Its preview shows once the site has rebuilt.`);
	  return result.url
	}
	async function askImage(current) {
	  const answer = await ask({ kind: "image", ...current });
	  if (!answer) return null
	  if (!answer.file) return answer
	  try {
	    const result = await command("editor-upload", { folder: pageFolder(), name: answer.file.name, data: await toBase64(answer.file) });
	    return { url: result.name, alt: answer.alt, caption: answer.caption, preview: URL.createObjectURL(answer.file) }
	  } catch (error) {
	    toast(`Couldn't upload the image: ${error.message}`, "error");
	    return null
	  }
	}
	async function editRaw(session, path) {
	  const node = session.get(path);
	  if (!node) return
	  const markdown = node.type === "raw"
	    ? node.markdown
	    : (await command("editor-markdown", { mdast: toMdast(node.id, session.doc.nodes) })).markdown;
	  const value = await ask({ kind: "markdown", title: "Edit markdown", value: markdown });
	  if (value === null || value === undefined || value === markdown) return
	  const current = session.get(path);
	  if (!current) return
	  if (current.type === "raw") {
	    const tr = session.tr;
	    tr.set([...path, "markdown"], value);
	    session.apply(tr);
	    rendered.delete(current.id);
	    return
	  }
	  turnInto(session, { arrayPath: path.slice(0, -1), index: path.at(-1) }, "markdown", { markdown: value });
	}
	async function editImage(session, path) {
	  const node = session.get(path);
	  if (!node) return
	  const image = await askImage({ url: node.url, alt: node.alt, caption: node.caption });
	  if (!image) return
	  const tr = session.tr;
	  tr.set([...path, "url"], image.url);
	  tr.set([...path, "alt"], image.alt);
	  tr.set([...path, "caption"], image.caption);
	  session.apply(tr);
	  if (image.preview) rendered.set(node.id, `<img src="${image.preview}" alt="">`);
	  else if (image.url !== node.url) rendered.delete(node.id);
	}
	async function editLanguage(session, path) {
	  const node = session.get(path);
	  if (!node) return
	  const value = await ask({ kind: "prompt", title: "Code language", label: "Language", value: node.language, hint: "js, css, html, md, python… Empty for plain text.", confirm: "Set" });
	  if (value === null || value === undefined) return
	  const tr = session.tr;
	  tr.set([...path, "language"], value.trim().toLowerCase());
	  session.apply(tr);
	}
	async function editLink(session) {
	  const selection = session.selection;
	  if (selection?.type !== "text") return
	  const value = session.get(selection.path);
	  const caret = Math.min(selection.anchor_offset, selection.focus_offset);
	  const end = Math.max(selection.anchor_offset, selection.focus_offset);
	  const existing = value.marks.find(mark => session.get(mark.node_id)?.type === "link" && mark.start_offset <= caret && mark.end_offset >= end);
	  const href = existing ? session.get(existing.node_id).href : "";
	  if (!existing && caret === end) {
	    toast("Select some text to link it.");
	    return
	  }
	  const answer = await ask({ kind: "link", value: href, remove: Boolean(existing) });
	  if (answer === null || answer === undefined) return
	  const tr = session.tr;
	  if (existing) {
	    if (answer === "") {
	      tr.set_selection({ type: "text", path: selection.path, anchor_offset: existing.start_offset, focus_offset: existing.end_offset });
	      tr.toggle_mark("link");
	    } else {
	      tr.set([existing.node_id, "href"], answer);
	    }
	  } else if (answer) {
	    tr.set_selection(selection);
	    tr.toggle_mark("link", { href: answer });
	  }
	  session.apply(tr);
	}
	async function footnote(session, markId = null, markPath = null) {
	  const selection = session.selection;
	  if (!markPath && selection?.type !== "text") {
	    toast("Put the caret where the footnote goes.");
	    return
	  }
	  const path = markPath ?? selection.path;
	  if (!(session.inspect(path)?.mark_types ?? []).includes("footnote")) {
	    toast("A footnote can't go here.");
	    return
	  }
	  const before = session.get(path);
	  const existing = markId ? before.marks.find(mark => mark.node_id === markId) : null;
	  const node = existing ? session.get(markId) : null;
	  const current = node ? { source: node.source, label: node.source ? node.comment : before.content.slice(existing.start_offset, existing.end_offset) } : { source: "", label: "" };
	  const notes = footnotes();
	  const answer = await ask({ kind: "footnote", ...current, labels: notes.map(note => note.label), remove: Boolean(existing) });
	  if (answer === null || answer === undefined) return
	  const value = session.get(path);
	  const mark = existing ? value.marks.find(item => item.node_id === markId) : null;
	  const caret = mark ? mark.end_offset : Math.max(selection.anchor_offset, selection.focus_offset);
	  const inside = mark ? null : value.marks.find(item => item.start_offset < caret && item.end_offset > caret);
	  const start = mark ? mark.start_offset : inside ? inside.end_offset : caret;
	  const end = mark ? mark.end_offset : start;
	  const source = answer.source?.trim() ?? "";
	  const label = answer.label?.trim() ?? "";
	  const shown = answer === "" ? "" : source ? citationText(source, label) : label;
	  if (answer !== "" && !shown) return
	  const shift = shown.length - (end - start);
	  const content = value.content.slice(0, start) + shown + value.content.slice(end);
	  const others = value.marks
	    .filter(item => item !== mark)
	    .map(item => item.start_offset >= end ? { ...item, start_offset: item.start_offset + shift, end_offset: item.end_offset + shift } : item);
	  const tr = session.tr;
	  const id = markId ?? session.generate_id();
	  if (!markId && shown) tr.create({ id, type: "footnote", source, comment: source ? label : "" });
	  if (markId && shown) {
	    tr.set([id, "source"], source);
	    tr.set([id, "comment"], source ? label : "");
	  }
	  const marks = shown ? [...others, { start_offset: start, end_offset: start + shown.length, node_id: id }] : others;
	  tr.set(path, { ...value, content, marks: marks.sort((a, b) => a.start_offset - b.start_offset) });
	  tr.set_selection({ type: "text", path, anchor_offset: start + shown.length, focus_offset: start + shown.length });
	  session.apply(tr);
	  if (!shown || source || notes.some(note => note.label === label)) return
	  addFootnote(label);
	  window.dispatchEvent(new CustomEvent("vowel-open-notes", { detail: { label } }));
	}
	function listen() {
	  const session = () => app.session;
	  const on = (type, handler) => window.addEventListener(type, event => { if (app.mode !== "read") handler(event); });
	  on("vowel-edit-raw", event => editRaw(session(), event.detail.path));
	  on("vowel-edit-image", event => editImage(session(), event.detail.path));
	  on("vowel-edit-language", event => editLanguage(session(), event.detail.path));
	  on("vowel-edit-link", () => editLink(session()));
	  on("vowel-edit-footnote", event => footnote(session(), event.detail.id, event.detail.path));
	  on("vowel-edit-embed", event => editEmbed(session(), event.detail.path));
	}

	const GLOBAL_ENTRY = "#nav-global li:not(.more, .vowel-nav-insert, [aria-label='Social links'] li)";
	const LOCAL_LIST = "#nav-local ul:not([aria-label='Social links'])";
	function pageURL(href) {
	  const url = new URL(href, location.href).pathname.replace(/\.html$/, "").replace(/\/$/, "");
	  return url || "/"
	}
	function folderURL(href) {
	  const url = pageURL(href);
	  return url.slice(0, url.lastIndexOf("/")) || "/"
	}
	function listFolder(list) {
	  const link = list.querySelector(":scope > li:not(.more, .vowel-nav-insert) > a[href^='/']");
	  if (!link) return null
	  const url = folderURL(link.getAttribute("href"));
	  return { url, label: url === "/" ? "the site's root" : url.split("/").at(-1) }
	}
	function addLink(parentURL, label, content) {
	  const link = document.createElement("a");
	  link.href = "#";
	  link.setAttribute("role", "button");
	  link.title = `A new page in ${label}`;
	  link.setAttribute("aria-label", `New page in ${label}`);
	  link.innerHTML = content;
	  link.addEventListener("click", (event) => {
	    event.preventDefault();
	    event.stopPropagation();
	    remove();
	    newPage({ kind: "page", parentURL });
	  });
	  return link
	}
	function entryButton(entry) {
	  const link = entry.querySelector(":scope > a[href]");
	  if (!link) return null
	  const button = addLink(pageURL(link.getAttribute("href")), link.textContent.trim(), ICONS.plus);
	  button.className = "vowel-nav-add";
	  button.dataset.vowelClient = "";
	  const row = link.getBoundingClientRect();
	  const box = entry.getBoundingClientRect();
	  button.style.insetBlockStart = `${row.top - box.top - entry.clientTop}px`;
	  button.style.blockSize = `${row.height}px`;
	  return button
	}
	function listRow(list) {
	  const folder = listFolder(list);
	  if (!folder) return null
	  const row = document.createElement("li");
	  row.className = "vowel-nav-insert";
	  row.dataset.vowelClient = "";
	  row.append(addLink(folder.url, folder.label, ICONS.filePlus));
	  return row
	}
	let current = null;
	function remove() {
	  current?.element.remove();
	  current = null;
	}
	function show(event) {
	  const target = event.target instanceof Element ? event.target : null;
	  if (target?.closest(".vowel-nav-add, .vowel-nav-insert")) return
	  const entry = target?.closest(GLOBAL_ENTRY);
	  const list = entry ? null : target?.closest(LOCAL_LIST);
	  const owner = entry ?? list;
	  if (current?.owner === owner) return
	  remove();
	  if (!owner) return
	  const element = entry ? entryButton(entry) : listRow(list);
	  if (!element) return
	  owner.append(element);
	  current = { owner, element };
	}
	function injectNavTools() {
	  document.addEventListener("pointerover", show);
	  document.addEventListener("focusin", show);
	  document.documentElement.addEventListener("pointerleave", remove);
	}

	var CHROME_CSS = `
/* Surfaces: menus, bars, dialogs. The theme's menu roles, else the
   page's own colors. */
.vowel-surface,
.vowel-menu {
  --color-shadow: var(--color-primary-02, #454545);
  color: var(--color-text-body, CanvasText);
  background: var(--color-background-menu, Canvas);
  border: 1px solid var(--color-border-panel, color-mix(in oklab, currentColor 15%, transparent));
  border-radius: var(--borderradius-loose, 0.5em);
  /* A shadow is dark in a dark scheme too. */
  box-shadow: 0 0 0.4em -0.3em var(--color-shadow), 0 -0.1em 0.9em -0.7em var(--color-shadow);
  font: inherit;
  line-height: 1.4;
}

.vowel-menu {
  display: grid;
  padding: 0.5em;
}

/* The menubar (main.js), across the bottom of the window: the file
   and whether it is saved, the formatting, the page's actions, the
   site's, then the mode switch, spread out. Its groups are its own
   items, so it wraps item by item where the window is narrow. */
.vowel-dock {
  position: fixed;
  inset-block-end: 0.75em;
  inset-inline: 2ch;
  z-index: 1500;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.25em 1ch;
  column-rule: 1px solid color-mix(in oklab, currentColor 15%, transparent);
  column-rule-inset: 0.5em;
  box-sizing: border-box;
  inline-size: calc(100% - 4ch);
  padding: 0.5em 1ch;

  &>[role=group] {
    display: contents;
  }

  /* Its buttons' corners are concentric with its own: its radius less
     its padding (per Sam, Dec 9). */
  & .vowel-button {
    border-radius: max(0px, calc(var(--borderradius-loose, 0.5em) - 0.25em));
  }
}

/*
  The menubar's groups are its flex items, so its column rule falls
  between groups only. A group too wide for the bar wraps inside.
*/
.vowel-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1ch;
  min-inline-size: 0;
}

/* Text: inherited. Set apart only by grey. */
.vowel-grey {
  color: color-mix(in oklab, currentColor 55%, transparent);
}

/* Buttons are quiet: no fill until hovered. */
.vowel-button {
  display: inline-flex;
  gap: 0.5em;
  align-items: center;
  padding: 0.35em 0.6em;
  font: inherit;
  text-align: start;
  color: inherit;
  background: none;
  border: 0;
  border-radius: var(--borderradius-tight, 0.25em);
  cursor: pointer;

  /* A pointer's hover only: a touch would leave it on. */
  @media (hover: hover) {
    &:hover:not(:disabled, [aria-disabled=true]) {
      background: color-mix(in oklab, currentColor 8%, transparent);
    }
  }

  &:focus-visible {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -2px;
  }

  /* A toolbar's button is disabled with aria-disabled, so the arrow
     keys still reach it. */
  &:is(:disabled, [aria-disabled=true]) {
    color: color-mix(in oklab, currentColor 35%, transparent);
    cursor: default;
  }

  &.primary {
    color: var(--color-background-body, Canvas);
    background: var(--color-link-body, LinkText);

    &:hover:not(:disabled) {
      background: color-mix(in oklab, var(--color-link-body, LinkText) 85%, CanvasText);
    }
  }

  &.danger:hover:not(:disabled, [aria-disabled=true]) {
    color: var(--color-icon-alert-danger, #c4554d);
  }

  &.icon-only {
    padding: 0.4em;
  }

  /* A button that is one even unhovered. */
  &.outlined {
    box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 22%, transparent);
  }
}

/* A menu's items fill its width. */
.vowel-menu>.vowel-button {
  inline-size: 100%;
}

.vowel-separator {
  block-size: 1px;
  margin: 0.25em 0;
  background: color-mix(in oklab, currentColor 12%, transparent);
  border: 0;
}

/* Fields look like text until they are used. */
.vowel-field {
  box-sizing: border-box;
  min-inline-size: 0;
  padding: 0.3em 0.5em;
  font: inherit;
  color: inherit;
  background: transparent;
  border: 1px solid color-mix(in oklab, currentColor 18%, transparent);
  border-radius: var(--borderradius-tight, 0.25em);

  &:hover {
    border-color: color-mix(in oklab, currentColor 30%, transparent);
  }

  &:focus {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -1px;
    border-color: transparent;
  }
}

/* Forms (DESIGN.md, "Forms"): every property is a row of four
   columns, its kind's icon, its name, its value, and a gutter for the
   button that removes it. A row is a subgrid, and so is a box (an
   object's rows), which spans the first three, so every value starts on
   the same line however deep it is. Every line of a form is 2em high. */
.vowel-rows {
  display: grid;
  grid-template-columns: 1em minmax(6em, 10em) minmax(0, 1fr) 2em;
  gap: 0.5em 0.75em;
  align-items: start;
}

.vowel-row,
.vowel-box {
  display: grid;
  grid-template-columns: subgrid;
  align-items: start;
}

.vowel-row {
  grid-column: 1 / -1;

  &>:is(.vowel-row-icon, .vowel-row-name) {
    display: flex;
    align-items: center;
    min-block-size: 2em;
    overflow-wrap: anywhere;
  }

  &>.vowel-row-icon {
    grid-column: 1;
  }

  &>.vowel-row-name {
    grid-column: 2;
  }

  /* A name being typed (NewProperty.svelte) is a field in its column. */
  &>input.vowel-row-name {
    min-block-size: 0;
  }
}

.vowel-row-value {
  grid-column: 3;
  display: flex;
  gap: 0.5em;
  align-items: center;
  min-block-size: 2em;
  min-inline-size: 0;

  &>:first-child:not(button, [type=checkbox], [type=color]) {
    flex: 1;
  }
}

/* Inside a box, a row with nothing to remove keeps the trash can's
   place, so every field in the box is as wide. */
.vowel-box .vowel-row:not(.vowel-row-tab)>.vowel-row-value:not(:has(>.vowel-row-remove))::after {
  content: "";
  flex: none;
  inline-size: 2em;
}

.vowel-row-description {
  grid-column: 3;
  margin: 0;
}

/* The gutter's button, shown on its row's hover, or its box's, where
   there is a pointer to hover with; on a touch screen, always. */
.vowel-row-remove {
  grid-column: 4;
  justify-self: center;

  @media (hover: hover) {
    opacity: 0;

    .vowel-row:hover>&,
    .vowel-row:hover>.vowel-row-value>&,
    .vowel-box:hover+&,
    &:hover,
    &:focus-visible {
      opacity: 1;
    }
  }

  /* Beside a value, as wide as the place an empty value keeps for it,
     so a filled field and an empty one are as wide. */
  .vowel-row-value>& {
    flex: none;
    inline-size: 2em;
    justify-content: center;
  }
}

/* A box is an object's rows inside a border, drawn outside them, so
   they keep the form's columns. Its name above it is its tab: a border
   on three sides, open into the box. */
.vowel-box {
  position: relative;
  grid-column: 1 / 4;
  row-gap: 0.5em;
  margin-block: 0.75em;
  padding-block: 0.25em;

  &::before {
    content: "";
    position: absolute;
    inset: -0.5em;
    border: 1px solid color-mix(in oklab, currentColor 15%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    pointer-events: none;
  }

  .vowel-row-tab+& {
    margin-block-start: 0.5em;

    &::before {
      border-start-start-radius: 0;
    }
  }

  & .vowel-box::before {
    inset-inline: -0.25em;
  }
}

/* A tab is as wide as its name, so it is laid out on its own, with the
   form's gap between its icon and its name. */
.vowel-row.vowel-row-tab {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 0.75em;
  grid-column: 1 / 3;
  justify-self: start;
  padding-inline-end: 0.5em;

  &::before {
    content: "";
    position: absolute;
    inset: -0.25em -0.5em calc(-0.5em - 1px);
    border: 1px solid color-mix(in oklab, currentColor 15%, transparent);
    border-block-end: 0;
    border-radius: var(--borderradius-tight, 0.25em) var(--borderradius-tight, 0.25em) 0 0;
    background: var(--color-background-menu, Canvas);
    z-index: -1;
  }

  /* Inside a box, the border is a step in. */
  .vowel-box &::before {
    inset-inline-start: -0.25em;
  }
}

/* "New property" and "New item" line up with the rows' icons and names. */
.vowel-button.vowel-row-new {
  grid-column: 1 / 3;
  display: grid;
  grid-template-columns: subgrid;
  justify-self: start;
  padding: 0;
  min-block-size: 2em;

  /* A light fill on hover, spread past its box with a shadow, so the
     icon and the name stay on the rows' lines. */
  @media (hover: hover) {
    &:hover:not(:disabled) {
      --_color-hover: color-mix(in oklab, currentColor 6%, transparent);
      color: inherit;
      background: var(--_color-hover);
      box-shadow: 0 0 0 0.3em var(--_color-hover);
    }
  }
}

/* A list of objects' items, in its one box: each a subgrid of the
   box's columns, a hairline beneath all but the last, then "New item". */
.vowel-item {
  position: relative;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  row-gap: 0.5em;
  padding-block-end: 0.75em;
  border-block-end: 1px solid color-mix(in oklab, currentColor 12%, transparent);
}

/* An item's trash can is in the form's gutter, outside the box, beside
   the item's first line. */
.vowel-item-remove {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: calc(100% + 1.25em);

  @media (hover: hover) {
    opacity: 0;

    .vowel-item:hover>&,
    &:focus-visible {
      opacity: 1;
    }
  }
}

.vowel-row-badges {
  grid-column: 2 / 4;
  display: flex;
  flex-wrap: wrap;
  gap: 0.375em;
}

/* A word in a list, or a property to add: a rounded chip. */
.vowel-badge {
  display: inline-flex;
  gap: 0.375em;
  align-items: center;
  padding: 0.125em 0.625em;
  font: inherit;
  color: inherit;
  background: color-mix(in oklab, currentColor 8%, transparent);
  border: 0;
  border-radius: 1em;

  &:is(button) {
    cursor: pointer;
  }

  &:is(button):hover {
    background: color-mix(in oklab, currentColor 14%, transparent);
  }

  &>.vowel-icon {
    opacity: 0.6;
  }

  &>button {
    display: flex;
    margin-inline-end: -0.375em;
    padding: 0.125em;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
  }
}

/* Radix's icons are 15 by 15, drawn at the text's size. */
.vowel-icon {
  flex: none;
  inline-size: 1em;
  block-size: 1em;
}

/* The page's own metadata is edited in place (Properties.svelte), so
   the build's copy is hidden while the editor's stands in for it.
   Reading, nothing is mounted, and the build's shows. */
html[data-vowel-editing] main>:is([class*="fm_"]:not(h1), [itemprop]:not(h1, section, nav)):not([data-vowel-client]),
html[data-vowel-editing] main>figure:has(>[itemprop=image]) {
  display: none;
}

html[data-vowel-editing] main>h1 {
  outline: none;
  cursor: text;
}

html[data-vowel-editing] main>h1:empty::before {
  content: attr(data-placeholder);
  opacity: 0.3;
}

/* The local nav's "+" (nav.js): the theme's own link, greyed. */
#nav-local li.vowel-nav-insert {
  list-style: none;

  &>a {
    opacity: 0.6;

    &:hover,
    &:focus-visible {
      opacity: 1;
    }

    /* As tall as the row's text: a theme may trim the links' line to
       their capitals, and a taller icon made the row grow, so the nav
       shuddered under the pointer. The icon keeps its size, and its
       margins take the difference back. */
    &>svg {
      display: inline-block;
      margin-block: calc((1cap - 1em) / 2);
      vertical-align: middle;
    }
  }
}

/* The global nav's "+", over the end of an entry's row, so nothing
   moves. Its top and height are its row's, set by nav.js. */
#nav-global li:has(>.vowel-nav-add) {
  position: relative;
}

.vowel-nav-add {
  position: absolute;
  inset-inline-end: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  inline-size: 1.75em;
  border-radius: var(--borderradius-tight, 0.25em);
  color: inherit;
  opacity: 0.6;

  &:hover,
  &:focus-visible {
    opacity: 1;
    background: color-mix(in oklab, currentColor 10%, transparent);
  }
}
`;

	var root$e = from_html(`<button type="button" role="menuitem" class="svelte-9fczuw"><span class="icon svelte-9fczuw"></span> </button>`);
	var root_1$c = from_html(`<span aria-hidden="true"> </span>`);
	var root_2$b = from_html(`<button type="button" class="mark svelte-9fczuw"><!></button>`);
	var root_3$9 = from_html(`<div class="vowel-format" data-vowel-client="" role="group" aria-label="Formatting"><div class="turn vowel-group"><button type="button" id="vowel-kind" class="kind svelte-9fczuw" aria-haspopup="menu" command="toggle-popover"> <span aria-hidden="true">▾</span></button> <div id="vowel-kinds" class="vowel-menu dropdown svelte-9fczuw" popover="auto" role="menu" tabindex="-1" aria-labelledby="vowel-kind"></div></div> <div class="vowel-group"></div> <div class="vowel-group"><button type="button" class="mark svelte-9fczuw" title="Link (⌘K)" aria-label="Link" aria-keyshortcuts="Meta+K"></button> <button type="button" class="mark svelte-9fczuw" title="Footnote" aria-label="Footnote"></button> <button type="button" class="mark svelte-9fczuw" title="Clear formatting" aria-label="Clear formatting"></button></div></div>`);

	const $$css$c = {
		hash: 'svelte-9fczuw',
		code: 'button.svelte-9fczuw {display:inline-flex;align-items:center;gap:0.4em;min-inline-size:1.75em;min-block-size:2em;justify-content:center;padding:0 0.55em;font:inherit;font-weight:500;color:inherit;background:none;border:0;border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;&:focus-visible {outline:2px solid var(--editing, Highlight);outline-offset:-2px;}}\n\n  @media (hover: hover) {button.svelte-9fczuw:hover:not([aria-disabled=true]) {background:color-mix(in oklab, currentColor 8%, transparent);}\n  }\n\n  /* A mark that is on: the link color, and a fill, since color alone\n     doesn\'t say so. */.mark[aria-pressed=true].svelte-9fczuw {color:var(--color-link-body, LinkText);background:color-mix(in oklab, currentColor 12%, transparent);}button[aria-disabled=true].svelte-9fczuw {opacity:0.35;cursor:default;}\n\n  /* The bar is at the bottom, so its menu opens above its button. */.kind.svelte-9fczuw {anchor-name:--vowel-kind;}.dropdown.svelte-9fczuw {position-anchor:--vowel-kind;position-area:block-start span-inline-end;position-try-fallbacks:flip-inline;inset:auto;margin:0 0 0.5em;inline-size:14em;\n\n    /* .vowel-menu\'s grid would show it closed. */&:not(:popover-open) {display:none;}}.dropdown.svelte-9fczuw button:where(.svelte-9fczuw) {justify-content:flex-start;font-weight:400;}.icon.svelte-9fczuw {display:flex;justify-content:center;inline-size:1.5em;opacity:0.55;}'
	};

	function FormatBar($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$c);

		// At the bottom of the window while editing: the caret's block kind,
		// and the marks, which apply to selected text.
		const selection = user_derived(() => $$props.session?.selection);

		const inText = user_derived(() => get$1(selection)?.type === "text");
		const ranged = user_derived(() => get$1(inText) && get$1(selection).anchor_offset !== get$1(selection).focus_offset);

		const owner = user_derived(() => get$1(inText)
			? $$props.session.get(get$1(selection).path.slice(0, -1))
			: null);

		const marks = user_derived(() => {
			if (!get$1(ranged)) return new Set();

			return new Set($$props.session.selected_marks?.map((mark) => mark.node?.type ?? $$props.session.get(mark.node_id)?.type) ?? []);
		});

		const allowed = user_derived(() => get$1(inText)
			? $$props.session.inspect(get$1(selection).path)?.mark_types ?? []
			: []);

		function toggle(type) {
			const tr = $$props.session.tr;

			tr.toggle_mark(type);
			$$props.session.apply(tr);
		}

		const kindLabel = user_derived(() => {
			if (!get$1(owner)) return "Paragraph";
			if (get$1(owner).type === "heading") return `Heading ${Math.max(1, get$1(owner).level - 1)}`;
			if (get$1(owner).type === "list_item") return "List";

			return "Paragraph";
		});

		let kinds = state(null);
		let kindsOpen = state(false);
		const kindsDisabled = user_derived(() => get$1(owner)?.type !== "paragraph" && get$1(owner)?.type !== "heading");
		const turnable = BLOCK_KINDS.filter((kind) => !["divider", "listing", "image", "card", "preview", "table"].includes(kind.id));

		async function turn(kind) {
			get$1(kinds)?.hidePopover();

			const place = blockAt($$props.session.selection);

			if (!place) return;

			await chooseKind($$props.session, place, kind.id);
		}

		/** Into the dock after the file and its state (PageMenu.svelte). */
		function dock(element) {
			const info = document.querySelector(".vowel-dock>.info");

			if (info) info.after(element); else document.querySelector(".vowel-dock")?.prepend(element);
		}

		// A press keeps the caret in the page: the buttons act on click, so
		// the keyboard can use them too.
		const keep = (event) => event.preventDefault();

		/** A button that does nothing now is still in the toolbar's order. */
		const idle = (event) => event.currentTarget.ariaDisabled === "true";

		/**
		 * The kinds menu: opened from the keyboard, it takes focus, and the
		 * arrows move through it; Escape closes it, back to its button.
		 */
		function ontoggle(event) {
			set(kindsOpen, event.newState === "open");

			if (event.newState !== "open" || document.activeElement?.id !== "vowel-kind") return;

			get$1(kinds).querySelector("button")?.focus();
		}

		function onkindskey(event) {
			const items = [...get$1(kinds).querySelectorAll("button")];
			const at = items.indexOf(document.activeElement);

			const steps = {
				ArrowDown: at + 1,
				ArrowUp: at - 1,
				Home: 0,
				End: items.length - 1
			};

			if (!(event.key in steps)) return;

			event.preventDefault();
			items.at(steps[event.key] % items.length)?.focus();
		}

		// Each mark's name, its tooltip with its shortcut, and the shortcut
		// as aria-keyshortcuts spells it.
		const MARKS = [
			{
				type: "strong",
				label: "B",
				name: "Bold",
				title: "Bold (⌘B)",
				keys: "Meta+B",
				style: "font-weight: 700"
			},

			{
				type: "emphasis",
				label: "i",
				name: "Italic",
				title: "Italic (⌘I)",
				keys: "Meta+I",
				style: "font-style: italic"
			},

			{
				type: "strikethrough",
				label: "S",
				name: "Strikethrough",
				title: "Strikethrough (⌘⇧X)",
				keys: "Meta+Shift+X",
				style: "text-decoration: line-through"
			},

			{
				type: "inline_code",
				icon: "inlineCode",
				name: "Code",
				title: "Code (⌘E)",
				keys: "Meta+E"
			},

			{
				type: "highlight",
				icon: "highlight",
				name: "Highlight",
				title: "Highlight (⌘⇧H)",
				keys: "Meta+Shift+H"
			}
		];

		var div = root_3$9();
		var div_1 = child(div);
		var button = child(div_1);
		var text = child(button);

		var div_2 = sibling(button, 2);

		each(div_2, 21, () => turnable, index, ($$anchor, kind) => {
			var button_1 = root$e();
			var span = child(button_1);

			html(span, () => ICONS[get$1(kind).icon], true);

			var text_1 = sibling(span, 1, true);
			template_effect(() => set_text(text_1, get$1(kind).label));
			delegated('mousedown', button_1, keep);
			delegated('click', button_1, () => turn(get$1(kind)));
			append($$anchor, button_1);
		});
		bind_this(div_2, ($$value) => set(kinds, $$value), () => get$1(kinds));

		var div_3 = sibling(div_1, 2);

		each(div_3, 21, () => MARKS, index, ($$anchor, mark) => {
			var button_2 = root_2$b();
			var node = child(button_2);

			{
				var consequent = ($$anchor) => {
					var fragment = comment();
					var node_1 = first_child(fragment);

					html(node_1, () => ICONS[get$1(mark).icon]);
					append($$anchor, fragment);
				};

				var alternate = ($$anchor) => {
					var span_1 = root_1$c();
					var text_2 = only_child(span_1, true);

					template_effect(() => {
						set_style(span_1, get$1(mark).style);
						set_text(text_2, get$1(mark).label);
					});

					append($$anchor, span_1);
				};

				if_block(node, ($$render) => {
					if (get$1(mark).icon) $$render(consequent); else $$render(alternate, -1);
				});
			}

			template_effect(
				($0, $1) => {
					set_attribute(button_2, 'title', get$1(mark).title);
					set_attribute(button_2, 'aria-label', get$1(mark).name);
					set_attribute(button_2, 'aria-keyshortcuts', get$1(mark).keys);
					set_attribute(button_2, 'aria-pressed', $0);
					set_attribute(button_2, 'aria-disabled', $1);
				},
				[
					() => get$1(marks).has(get$1(mark).type),
					() => !get$1(ranged) || !get$1(allowed).includes(get$1(mark).type)
				]
			);

			delegated('mousedown', button_2, keep);

			delegated('click', button_2, (event) => {
				if (!idle(event)) toggle(get$1(mark).type);
			});

			append($$anchor, button_2);
		});

		var div_4 = sibling(div_3, 2);
		var button_3 = child(div_4);

		html(button_3, () => ICONS.link, true);

		var button_4 = sibling(button_3, 2);

		html(button_4, () => ICONS.footnote, true);

		var button_5 = sibling(button_4, 2);

		html(button_5, () => ICONS.clear, true);
		attach(div, () => dock);

		template_effect(
			($0, $1, $2) => {
				set_attribute(button, 'aria-expanded', get$1(kindsOpen));
				set_attribute(button, 'aria-disabled', get$1(kindsDisabled));
				set_attribute(button, 'commandfor', get$1(kindsDisabled) ? null : "vowel-kinds");
				set_text(text, `${get$1(kindLabel) ?? ''} `);
				set_attribute(button_3, 'aria-pressed', $0);
				set_attribute(button_3, 'aria-disabled', $1);
				set_attribute(button_4, 'aria-disabled', $2);
				set_attribute(button_5, 'aria-disabled', !get$1(ranged));
			},
			[
				() => get$1(marks).has("link"),
				() => !get$1(ranged) || !get$1(allowed).includes("link"),
				() => !get$1(inText) || !get$1(allowed).includes("footnote")
			]
		);

		delegated('mousedown', button, keep);
		event('toggle', div_2, ontoggle);
		delegated('keydown', div_2, onkindskey);
		delegated('mousedown', button_3, keep);

		delegated('click', button_3, (event) => {
			if (!idle(event)) editLink($$props.session);
		});

		delegated('mousedown', button_4, keep);

		delegated('click', button_4, (event) => {
			if (!idle(event)) footnote($$props.session);
		});

		delegated('mousedown', button_5, keep);

		delegated('click', button_5, (event) => {
			if (!idle(event)) clearMarks($$props.session);
		});

		append($$anchor, div);
		pop();
	}

	delegate(['mousedown', 'keydown', 'click']);

	var root$d = from_html(`<button type="button" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"><!></span> </button>`);
	var root_1$b = from_html(`<div class="submenu svelte-16s9cnx"><!> <form class="other svelte-16s9cnx"><span class="icon svelte-16s9cnx"><!></span> <input class="vowel-field svelte-16s9cnx" type="text" placeholder="Other" aria-label="Another alert type"/></form></div>`);
	var root_2$a = from_html(`<div class="vowel-drop-line svelte-16s9cnx" data-vowel-client=""></div>`);
	var root_3$8 = from_html(`<div class="vowel-handle svelte-16s9cnx" data-vowel-client=""><button type="button" title="Add a block below" aria-label="Add a block" class="svelte-16s9cnx"></button> <button type="button" title="Drag to move, click for the menu" class="grip svelte-16s9cnx" aria-label="Block menu"></button></div>`);
	var root_4$7 = from_html(`<div class="vowel-backdrop svelte-16s9cnx" data-vowel-client="" role="presentation"></div>`);
	var root_5$6 = from_html(`<button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span><span class="label"> </span><span class="more svelte-16s9cnx"> </span></button> <!>`, 1);
	var root_6$6 = from_html(`<button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span><span class="label"> </span></button>`);
	var root_7$5 = from_html(`<div class="vowel-block-menu vowel-add-menu vowel-menu svelte-16s9cnx" data-vowel-client="" role="menu" tabindex="-1"><div class="scroll svelte-16s9cnx"></div></div>`);
	var root_8$5 = from_html(`<button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span> </button>`);
	var root_9$5 = from_html(`<div class="submenu svelte-16s9cnx"></div>`);
	var root_10$4 = from_html(`<button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span>Alert type <span class="more svelte-16s9cnx"> </span></button> <!>`, 1);
	var root_11$3 = from_html(`<button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span>Options</button>`);
	var root_12$3 = from_html(`<div class="vowel-block-menu vowel-menu svelte-16s9cnx" data-vowel-client="" role="menu" aria-label="Block" tabindex="-1"><div class="scroll svelte-16s9cnx"><button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx">↻</span>Turn into <span class="more svelte-16s9cnx"> </span></button> <!> <!> <!> <button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span>Duplicate</button> <button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx">↑</span>Move up<kbd class="svelte-16s9cnx">⌥⇧↑</kbd></button> <button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx">↓</span>Move down<kbd class="svelte-16s9cnx">⌥⇧↓</kbd></button> <button type="button" role="menuitem" class="svelte-16s9cnx"><span class="icon svelte-16s9cnx"></span>Edit as markdown</button> <div class="separator svelte-16s9cnx" role="separator"></div> <button type="button" role="menuitem" class="danger svelte-16s9cnx"><span class="icon svelte-16s9cnx">⌫</span>Delete</button></div></div>`);
	var root_13$3 = from_html(`<!> <!> <!> <!>`, 1);

	const $$css$b = {
		hash: 'svelte-16s9cnx',
		code: '.vowel-handle.svelte-16s9cnx {position:fixed;z-index:900;display:flex;gap:1px;}.vowel-handle.svelte-16s9cnx button:where(.svelte-16s9cnx) {display:grid;place-items:center;inline-size:28px;block-size:28px;padding:0;font:inherit;color:color-mix(in oklab, currentColor 40%, transparent);background:none;border:0;border-radius:4px;cursor:pointer;}.vowel-handle.svelte-16s9cnx .grip:where(.svelte-16s9cnx) {cursor:grab;}.vowel-handle.svelte-16s9cnx button:where(.svelte-16s9cnx):hover {color:color-mix(in oklab, currentColor 70%, transparent);background:color-mix(in oklab, currentColor 8%, transparent);}.vowel-drop-line.svelte-16s9cnx {position:fixed;z-index:950;block-size:4px;background:rgb(35 131 226 / 0.5);border-radius:2px;pointer-events:none;}.vowel-backdrop.svelte-16s9cnx {position:fixed;inset:0;z-index:1550;}\n\n  /* The menu clips its scrolling list to its corners, so the scrollbar\n     stays inside them, on the menu\'s own background. */.vowel-block-menu.svelte-16s9cnx {position:fixed;z-index:1600;display:flex;inline-size:280px;padding:0;overflow:hidden;}\n\n  /* One column, the menu\'s width: the "Other" field would widen it. */.scroll.svelte-16s9cnx {display:grid;grid-template-columns:minmax(0, 1fr);align-content:start;flex:1;padding:0.5em;overflow-y:auto;scrollbar-width:thin;scrollbar-color:color-mix(in oklab, currentColor 25%, transparent) transparent;}.vowel-block-menu.svelte-16s9cnx button:where(.svelte-16s9cnx) {display:flex;align-items:center;gap:8px;padding:6px 10px;font:inherit;text-align:start;color:inherit;background:none;border:0;border-radius:4px;cursor:pointer;}.vowel-block-menu.svelte-16s9cnx button:where(.svelte-16s9cnx):hover {background:color-mix(in oklab, currentColor 8%, transparent);}.icon.svelte-16s9cnx {display:flex;justify-content:center;inline-size:1.5em;opacity:0.55;}.more.svelte-16s9cnx,\n  kbd.svelte-16s9cnx {margin-inline-start:auto;font:inherit;opacity:0.45;}.submenu.svelte-16s9cnx {display:grid;grid-template-columns:minmax(0, 1fr);margin:2px 0 4px 20px;padding-inline-start:6px;border-inline-start:1px solid color-mix(in oklab, currentColor 12%, transparent);}.separator.svelte-16s9cnx {block-size:1px;margin:4px 0;background:color-mix(in oklab, currentColor 9%, transparent);}.other.svelte-16s9cnx {display:flex;gap:0.25em;align-items:center;padding:0.15em 0.35em;& input:where(.svelte-16s9cnx) {flex:1;min-inline-size:0;}}.danger.svelte-16s9cnx:hover {color:var(--color-icon-alert-danger, #c4554d);}'
	};

	function BlockHandle($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$b);

		const // The handle beside the block under the pointer, as Notion's: "+"
		// adds a block below it, of a kind chosen from a menu, and "⋮⋮" opens
		// the block's menu. The blocks are section#content's children.
		// The block under the pointer, kept to place the handle again when
		// anything scrolls, so the handle stays beside its block.
		/**
		 * Places the handle on the block's first line of text, centered on
		 * it whatever the line height (a theme may leave it `normal`), and on
		 * the block's top where it has no text (an image, a divider).
		 */
		// Inside the window where the content starts at its edge (no theme).
		/** The box of a block's first line of text, but for its option bar's. */
		// Any scroll, of the page or of a layout's own scrolling box.
		// "+" opens the kinds; the chosen one is added below the block.
		// "+" adds the kind below the block; ⌘/ on an empty paragraph turns
		// the paragraph itself.
		/**
		 * ⌘/ (Ctrl+/): the menu of the block with the caret, from the
		 * keyboard, below the block. On an empty paragraph it is the kinds,
		 * which the paragraph becomes; on any other block, its own menu.
		 */
		/**
		 * Gives the page's text its focus back, with its caret, after a menu
		 * opened from the keyboard took it.
		 */
		/** A menu opened from the keyboard starts on its first item. */
		/**
		 * The menu's keys: the arrows, Home and End move through it, a
		 * letter to the next item it begins, → opens a submenu, and Escape
		 * closes it. They stay in the menu, away from the page's text.
		 */
		/**
		 * Keeps a menu on the screen and above the menubar, however tall it
		 * grows (a submenu opening): moved up, and scrolling if it must, and
		 * moved in from the window's edge.
		 */
		// Opened from the keyboard below a block, it goes above the block
		// where there is no room below, rather than over it.
		// A block with options (BlockBar.svelte) lists them in its menu too,
		// which is how the keyboard reaches them: ⌘/, then Options.
		// Dragging the grip moves the block; a press without a drag opens the
		// menu. The line shows where it will land.
		// An alert's type: GFM's five, and the two more Vowel colors, or any
		// word ("Other").
		/** An alert type typed under "Other": one word. */
		alertTypes = ($$anchor, current = noop, choose = noop) => {
			var div = root_1$b();
			var node_1 = child(div);

			each(node_1, 17, () => ALERT_TYPES, index, ($$anchor, type) => {
				var button = root$d();
				var span = child(button);
				var node_2 = child(span);

				{
					var consequent = ($$anchor) => {
						var fragment = comment();
						var node_3 = first_child(fragment);

						html(node_3, () => ICONS.check);
						append($$anchor, fragment);
					};

					if_block(node_2, ($$render) => {
						if (current() === get$1(type)) $$render(consequent);
					});
				}

				var text_1 = sibling(span, 1, true);
				template_effect(($0) => set_text(text_1, $0), [() => alertLabel(get$1(type))]);
				delegated('mousedown', button, (event) => event.preventDefault());

				delegated('click', button, () => {
					choose()(get$1(type));
				});

				append($$anchor, button);
			});

			var form = sibling(node_1, 2);
			var span_1 = child(form);
			var node_4 = child(span_1);

			{
				var consequent_1 = ($$anchor) => {
					var fragment_1 = comment();
					var node_5 = first_child(fragment_1);

					html(node_5, () => ICONS.check);
					append($$anchor, fragment_1);
				};

				var d = user_derived(() => current() && !ALERT_TYPES.includes(current()));

				if_block(node_4, ($$render) => {
					if (get$1(d)) $$render(consequent_1);
				});
			}

			var input = sibling(span_1, 2);

			template_effect(($0) => set_value(input, $0), [
				() => current() && !ALERT_TYPES.includes(current()) ? current() : ""
			]);

			event('submit', form, (event) => {
				event.preventDefault();

				const word = alertWord(get$1(otherType));

				if (word) choose()(word);
			});

			delegated('input', input, (event) => set(otherType, event.currentTarget.value, true));
			delegated('mousedown', input, (event) => event.stopPropagation());
			append($$anchor, div);
		};

		let hovered = state(null);
		let menu = state(null);
		let turnOpen = state(false);
		let alertOpen = state(false);

		function blocks() {
			const content = document.getElementById("content");

			return content
				? [...content.querySelectorAll(":scope > [data-type=node]")]
				: [];
		}

		// The block under the pointer, kept to place the handle again when
		// anything scrolls, so the handle stays beside its block.
		let hoveredElement = null;

		function onpointermove(event) {
			const host = document.getElementById("content");

			if (get$1(menu) || get$1(drag) || !host) return;

			const editorRect = host.getBoundingClientRect();

			if (event.clientX < editorRect.left - 90 || event.clientX > editorRect.right + 20) {
				set(hovered, null);
				hoveredElement = null;

				return;
			}

			const elements = blocks();

			const index = elements.findIndex((element) => {
				const rect = element.getBoundingClientRect();

				return event.clientY >= rect.top - 4 && event.clientY <= rect.bottom + 4;
			});

			if (index === -1) return;

			hoveredElement = elements[index];
			measure(index, hoveredElement);
		}

		/**
		 * Places the handle on the block's first line of text, centered on
		 * it whatever the line height (a theme may leave it `normal`), and on
		 * the block's top where it has no text (an image, a divider).
		 */
		function measure(index, element) {
			const host = document.getElementById("content");

			if (!host || !element.isConnected) {
				set(hovered, null);

				return;
			}

			const line = firstLine(element);
			const rect = element.getBoundingClientRect();

			const middle = line
				? line.top + line.height / 2
				: rect.top + Math.min(rect.height, 28) / 2;

			// Inside the window where the content starts at its edge (no theme).
			set(
				hovered,
				{
					index,
					top: middle - 14,
					left: Math.max(4, host.getBoundingClientRect().left - 52)
				},
				true
			);
		}

		/** The box of a block's first line of text, but for its option bar's. */
		function firstLine(element) {
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
				acceptNode: (node) => node.data.trim() && !node.parentElement?.closest(".vowel-block-bar") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
			});

			const range = document.createRange();

			for (let text = walker.nextNode(); text; text = walker.nextNode()) {
				range.selectNodeContents(text);

				const box = [...range.getClientRects()].find((rect) => rect.height > 0);

				if (box) return box;
			}

			return null;
		}

		// Any scroll, of the page or of a layout's own scrolling box.
		user_effect(() => {
			const follow = () => {
				if (get$1(hovered) && hoveredElement) measure(get$1(hovered).index, hoveredElement);
			};

			window.addEventListener("scroll", follow, { capture: true, passive: true });

			return () => window.removeEventListener("scroll", follow, { capture: true });
		});

		const place = user_derived(() => get$1(hovered) && $$props.session
			? {
				arrayPath: [$$props.session.doc.document_id, "body"],
				index: get$1(hovered).index
			}
			: null);

		// "+" opens the kinds; the chosen one is added below the block.
		function add(event) {
			event.preventDefault();

			if (!get$1(place)) return;

			const top = get$1(hovered).top;

			set(
				menu,
				{
					...get$1(place),
					top,
					left: get$1(hovered).left + 24,
					adding: true
				},
				true
			);

			set(turnOpen, false);
		}

		// "+" adds the kind below the block; ⌘/ on an empty paragraph turns
		// the paragraph itself.
		async function addKind(kind, variant = null) {
			const at = { arrayPath: get$1(menu).arrayPath, index: get$1(menu).index };
			const replacing = get$1(menu).replacing;

			close();

			if (!replacing) insertParagraphAfter($$props.session, at);

			const target = replacing ? at : { arrayPath: at.arrayPath, index: at.index + 1 };

			if (kind !== "paragraph") await chooseKind($$props.session, target, kind);

			if (variant) {
				const tr = $$props.session.tr;

				tr.set([...target.arrayPath, target.index, "variant"], variant);
				$$props.session.apply(tr);
			}

			refocus();
		}

		/**
		 * ⌘/ (Ctrl+/): the menu of the block with the caret, from the
		 * keyboard, below the block. On an empty paragraph it is the kinds,
		 * which the paragraph becomes; on any other block, its own menu.
		 */
		function openByKey() {
			if (get$1(menu)) {
				close();
				refocus();

				return true;
			}

			const index = topIndex($$props.session?.selection);
			const element = index === null ? null : blocks()[index];

			if (!element) return false;

			const arrayPath = [$$props.session.doc.document_id, "body"];
			const node = $$props.session.get([...arrayPath, index]);
			const empty = node?.type === "paragraph" && !node.content.content;
			const rect = element.getBoundingClientRect();
			const host = document.getElementById("content").getBoundingClientRect();

			set(hovered, null);
			set(turnOpen, false);
			set(alertOpen, false);

			set(
				menu,
				{
					arrayPath,
					index,
					top: rect.bottom + 4,
					above: rect.top,
					left: host.left,
					adding: empty,
					replacing: empty,
					keyboard: true
				},
				true
			);

			return true;
		}

		/**
		 * Gives the page's text its focus back, with its caret, after a menu
		 * opened from the keyboard took it.
		 */
		function refocus() {
			const canvas = document.querySelector("main .svedit-canvas");

			if (!canvas || canvas.contains(document.activeElement)) return;

			canvas.focus();

			if (!$$props.session.selection) return;

			const tr = $$props.session.tr;

			tr.set_selection($$props.session.selection);
			$$props.session.apply(tr);
		}

		/** A menu opened from the keyboard starts on its first item. */
		function focusFirst(element) {
			if (!get$1(menu)?.keyboard) return;

			requestAnimationFrame(() => element.querySelector("button")?.focus());
		}

		/**
		 * The menu's keys: the arrows, Home and End move through it, a
		 * letter to the next item it begins, → opens a submenu, and Escape
		 * closes it. They stay in the menu, away from the page's text.
		 */
		function onmenukey(event) {
			event.stopPropagation();

			if (event.key === "Escape") {
				event.preventDefault();
				close();
				refocus();

				return;
			}

			if (event.target.matches("input")) return;

			const items = [...event.currentTarget.querySelectorAll("button")];
			const at = items.indexOf(document.activeElement);

			const steps = {
				ArrowDown: at + 1,
				ArrowUp: at - 1,
				Home: 0,
				End: items.length - 1
			};

			if (event.key in steps) {
				event.preventDefault();
				items.at(steps[event.key] % items.length)?.focus();

				return;
			}

			if (event.key === "ArrowRight" && document.activeElement?.getAttribute("aria-expanded") === "false") {
				event.preventDefault();
				document.activeElement.click();

				return;
			}

			if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;

			const letter = event.key.toLowerCase();
			const ordered = [...items.slice(at + 1), ...items.slice(0, at + 1)];

			ordered.find((item) => item.textContent.trim().toLowerCase().startsWith(letter))?.focus();
		}

		function onwindowkey(event) {
			if ((event.metaKey || event.ctrlKey) && event.key === "/" && !event.altKey) {
				if (!openByKey()) return;

				event.preventDefault();
				event.stopImmediatePropagation();

				return;
			}

			if (get$1(menu) && event.key === "Escape") {
				close();
				refocus();
			}
		}

		function openMenu(event) {
			event.preventDefault();

			if (!get$1(place)) return;

			const tr = $$props.session.tr;

			tr.set_selection({
				type: "node",
				path: get$1(place).arrayPath,
				anchor_offset: get$1(place).index,
				focus_offset: get$1(place).index + 1
			});

			$$props.session.apply(tr);

			set(
				menu,
				{
					...get$1(place),
					top: get$1(hovered).top,
					left: get$1(hovered).left + 48
				},
				true
			);

			set(turnOpen, false);
		}

		function close() {
			set(menu, null);
			set(turnOpen, false);
			set(alertOpen, false);
		}

		/**
		 * Keeps a menu on the screen and above the menubar, however tall it
		 * grows (a submenu opening): moved up, and scrolling if it must, and
		 * moved in from the window's edge.
		 */
		function fit(element) {
			const place = () => {
				const bar = document.querySelector(".vowel-dock")?.getBoundingClientRect();
				const bottom = (bar ? bar.top : window.innerHeight) - 8;
				const room = bottom - 8;

				element.style.maxBlockSize = `${room}px`;

				const height = Math.min(element.scrollHeight, room);

				// Opened from the keyboard below a block, it goes above the block
				// where there is no room below, rather than over it.
				const flipped = get$1(menu)?.above !== undefined && get$1(menu).top + height > bottom ? get$1(menu).above - 4 - height : null;

				const top = Math.max(8, flipped !== null && flipped >= 8
					? flipped
					: Math.min(get$1(menu)?.top ?? 8, bottom - height));

				element.style.top = `${top}px`;

				const left = Math.max(8, Math.min(get$1(menu)?.left ?? 8, window.innerWidth - element.offsetWidth - 8));

				element.style.left = `${left}px`;
			};

			place();

			const observer = new ResizeObserver(place);

			observer.observe(element.firstElementChild ?? element);

			return () => observer.disconnect();
		}

		// A block with options (BlockBar.svelte) lists them in its menu too,
		// which is how the keyboard reaches them: ⌘/, then Options.
		const optionsBar = user_derived(() => get$1(menu) && !get$1(menu).adding
			? blocks()[get$1(menu).index]?.querySelector(".vowel-block-bar")
			: null);

		function openOptions() {
			const bar = get$1(optionsBar);

			close();
			bar?.querySelector("input, select, button")?.focus();
		}

		async function act(action) {
			const at = { arrayPath: get$1(menu).arrayPath, index: get$1(menu).index };

			close();
			await action(at);
			refocus();
		}

		// Dragging the grip moves the block; a press without a drag opens the
		// menu. The line shows where it will land.
		let drag = state(null);

		function ongrip(event) {
			event.preventDefault();

			if (!get$1(place)) return;

			const from = get$1(place).index;
			const startY = event.clientY;

			set(drag, { from, to: from, moved: false, line: null }, true);

			const move = (moveEvent) => {
				if (Math.abs(moveEvent.clientY - startY) < 4 && !get$1(drag).moved) return;

				const elements = blocks();
				const rects = elements.map((element) => element.getBoundingClientRect());
				const before = rects.findIndex((rect) => moveEvent.clientY < rect.top + rect.height / 2);
				const to = before === -1 ? elements.length : before;
				const edge = to === elements.length ? rects.at(-1).bottom : rects[to].top;
				const editor = document.getElementById("content").getBoundingClientRect();

				set(
					drag,
					{
						from,
						to,
						moved: true,
						line: { top: edge - 2, left: editor.left, width: editor.width }
					},
					true
				);
			};

			const up = () => {
				window.removeEventListener("pointermove", move);
				window.removeEventListener("pointerup", up);

				const finished = get$1(drag);

				set(drag, null);

				if (!finished.moved) {
					openMenu(event);

					return;
				}

				const target = finished.to > finished.from ? finished.to - 1 : finished.to;
				const steps = target - finished.from;

				for (let step = 0; step < Math.abs(steps); step++) {
					moveBlock(
						$$props.session,
						{
							arrayPath: [$$props.session.doc.document_id, "body"],
							index: finished.from + Math.sign(steps) * step
						},
						Math.sign(steps)
					);
				}
			};

			window.addEventListener("pointermove", move);
			window.addEventListener("pointerup", up);
		}

		const turnable = BLOCK_KINDS.filter((kind) => ![
			"divider",
			"listing",
			"image",
			"page",
			"card",
			"preview",
			"table"
		].includes(kind.id));

		// An alert's type: GFM's five, and the two more Vowel colors, or any
		// word ("Other").
		const ALERT_TYPES = [
			"note",
			"tip",
			"important",
			"warning",
			"caution",
			"success",
			"danger"
		];

		const menuNode = user_derived(() => get$1(menu) && !get$1(menu).adding
			? $$props.session.get([...get$1(menu).arrayPath, get$1(menu).index])
			: null);

		let otherType = state("");

		/** An alert type typed under "Other": one word. */
		const alertWord = (text) => {
			const word = text.trim().toLowerCase();

			return (/^[a-z][\w-]*$/).test(word) ? word : null;
		};

		function setAlertType(variant) {
			const word = alertWord(variant);

			if (!word) return;

			const at = [...get$1(menu).arrayPath, get$1(menu).index];

			close();

			const tr = $$props.session.tr;

			tr.set([...at, "variant"], word);
			$$props.session.apply(tr);
		}

		var fragment_2 = root_13$3();

		event('pointermove', $window, onpointermove);
		event('keydown', $window, onwindowkey, true);

		var node_6 = first_child(fragment_2);

		{
			var consequent_2 = ($$anchor) => {
				var div_1 = root_2$a();

				template_effect(() => set_style(div_1, `top: ${get$1(drag).line.top ?? ''}px; left: ${get$1(drag).line.left ?? ''}px; width: ${get$1(drag).line.width ?? ''}px`));
				append($$anchor, div_1);
			};

			if_block(node_6, ($$render) => {
				if (get$1(drag)?.line) $$render(consequent_2);
			});
		}

		var node_7 = sibling(node_6, 2);

		{
			var consequent_3 = ($$anchor) => {
				var div_2 = root_3$8();
				var button_1 = child(div_2);

				html(button_1, () => ICONS.plus, true);

				var button_2 = sibling(button_1, 2);

				html(button_2, () => ICONS.grip, true);
				template_effect(() => set_style(div_2, `top: ${get$1(hovered).top ?? ''}px; left: ${get$1(hovered).left ?? ''}px`));
				delegated('mousedown', button_1, (event) => event.preventDefault());
				delegated('click', button_1, add);
				delegated('pointerdown', button_2, ongrip);
				append($$anchor, div_2);
			};

			if_block(node_7, ($$render) => {
				if (get$1(hovered) && !get$1(menu)) $$render(consequent_3);
			});
		}

		var node_8 = sibling(node_7, 2);

		{
			var consequent_4 = ($$anchor) => {
				var div_3 = root_4$7();

				delegated('pointerdown', div_3, close);
				append($$anchor, div_3);
			};

			if_block(node_8, ($$render) => {
				if (get$1(menu)) $$render(consequent_4);
			});
		}

		var node_9 = sibling(node_8, 2);

		{
			var consequent_7 = ($$anchor) => {
				var div_4 = root_7$5();
				var div_5 = child(div_4);

				each(div_5, 21, () => BLOCK_KINDS, index, ($$anchor, kind) => {
					var fragment_3 = comment();
					var node_10 = first_child(fragment_3);

					{
						var consequent_6 = ($$anchor) => {
							var fragment_4 = root_5$6();
							var button_3 = first_child(fragment_4);
							var span_2 = child(button_3);

							html(span_2, () => ICONS[get$1(kind).icon], true);

							var span_3 = sibling(span_2);
							var text_2 = only_child(span_3, true);
							var span_4 = sibling(span_3);
							var text_3 = only_child(span_4, true);

							var node_11 = sibling(button_3, 2);

							{
								var consequent_5 = ($$anchor) => {
									alertTypes($$anchor, () => null, () => (type) => addKind("note", type));
								};

								if_block(node_11, ($$render) => {
									if (get$1(alertOpen)) $$render(consequent_5);
								});
							}

							template_effect(() => {
								set_attribute(button_3, 'aria-expanded', get$1(alertOpen));
								set_text(text_2, get$1(kind).label);
								set_text(text_3, get$1(alertOpen) ? "⌄" : "›");
							});

							delegated('mousedown', button_3, (event) => event.preventDefault());

							delegated('click', button_3, () => {
								set(alertOpen, !get$1(alertOpen));
							});

							append($$anchor, fragment_4);
						};

						var alternate = ($$anchor) => {
							var button_4 = root_6$6();
							var span_5 = child(button_4);

							html(span_5, () => ICONS[get$1(kind).icon], true);

							var span_6 = sibling(span_5);
							var text_4 = only_child(span_6, true);
							template_effect(() => set_text(text_4, get$1(kind).label));
							delegated('mousedown', button_4, (event) => event.preventDefault());

							delegated('click', button_4, () => {
								addKind(get$1(kind).id);
							});

							append($$anchor, button_4);
						};

						if_block(node_10, ($$render) => {
							if (get$1(kind).id === "note") $$render(consequent_6); else $$render(alternate, -1);
						});
					}

					append($$anchor, fragment_3);
				});
				attach(div_4, () => fit);
				attach(div_4, () => focusFirst);

				template_effect(() => {
					set_style(div_4, `top: ${get$1(menu).top ?? ''}px; left: ${get$1(menu).left ?? ''}px`);
					set_attribute(div_4, 'aria-label', get$1(menu).replacing ? "Turn into" : "Add a block");
				});

				delegated('keydown', div_4, onmenukey);
				append($$anchor, div_4);
			};

			var consequent_12 = ($$anchor) => {
				var div_6 = root_12$3();
				var div_7 = child(div_6);
				var button_5 = child(div_7);
				var span_7 = sibling(child(button_5), 2);
				var text_5 = only_child(span_7, true);

				var node_12 = sibling(button_5, 2);

				{
					var consequent_8 = ($$anchor) => {
						var div_8 = root_9$5();

						each(div_8, 21, () => turnable, index, ($$anchor, kind) => {
							var button_6 = root_8$5();
							var span_8 = child(button_6);

							html(span_8, () => ICONS[get$1(kind).icon], true);

							var text_6 = sibling(span_8, 1, true);
							template_effect(() => set_text(text_6, get$1(kind).label));
							delegated('mousedown', button_6, (event) => event.preventDefault());

							delegated('click', button_6, () => {
								act((at) => chooseKind($$props.session, at, get$1(kind).id));
							});

							append($$anchor, button_6);
						});
						append($$anchor, div_8);
					};

					if_block(node_12, ($$render) => {
						if (get$1(turnOpen)) $$render(consequent_8);
					});
				}

				var node_13 = sibling(node_12, 2);

				{
					var consequent_10 = ($$anchor) => {
						var fragment_6 = root_10$4();
						var button_7 = first_child(fragment_6);
						var span_9 = child(button_7);

						html(span_9, () => ICONS.alert, true);

						var span_10 = sibling(span_9, 2);
						var text_7 = only_child(span_10);

						var node_14 = sibling(button_7, 2);

						{
							var consequent_9 = ($$anchor) => {
								alertTypes($$anchor, () => get$1(menuNode).variant || "note", () => setAlertType);
							};

							if_block(node_14, ($$render) => {
								if (get$1(alertOpen)) $$render(consequent_9);
							});
						}

						template_effect(
							($0) => {
								set_attribute(button_7, 'aria-expanded', get$1(alertOpen));
								set_text(text_7, `${$0 ?? ''} ${get$1(alertOpen) ? "⌄" : "›"}`);
							},
							[() => alertLabel(get$1(menuNode).variant || "note")]
						);

						delegated('mousedown', button_7, (event) => event.preventDefault());

						delegated('click', button_7, () => {
							set(alertOpen, !get$1(alertOpen));
						});

						append($$anchor, fragment_6);
					};

					if_block(node_13, ($$render) => {
						if (get$1(menuNode)?.type === "alert") $$render(consequent_10);
					});
				}

				var node_15 = sibling(node_13, 2);

				{
					var consequent_11 = ($$anchor) => {
						var button_8 = root_11$3();
						var span_11 = child(button_8);

						html(span_11, () => ICONS.select, true);
						delegated('mousedown', button_8, (event) => event.preventDefault());
						delegated('click', button_8, openOptions);
						append($$anchor, button_8);
					};

					if_block(node_15, ($$render) => {
						if (get$1(optionsBar)) $$render(consequent_11);
					});
				}

				var button_9 = sibling(node_15, 2);
				var span_12 = child(button_9);

				html(span_12, () => ICONS.copy, true);

				var button_10 = sibling(button_9, 2);
				var button_11 = sibling(button_10, 2);
				var button_12 = sibling(button_11, 2);
				var span_13 = child(button_12);

				html(span_13, () => ICONS.edit, true);

				var button_13 = sibling(button_12, 4);
				attach(div_6, () => fit);
				attach(div_6, () => focusFirst);

				template_effect(() => {
					set_style(div_6, `top: ${get$1(menu).top ?? ''}px; left: ${get$1(menu).left ?? ''}px`);
					set_attribute(button_5, 'aria-expanded', get$1(turnOpen));
					set_text(text_5, get$1(turnOpen) ? "⌄" : "›");
				});

				delegated('keydown', div_6, onmenukey);
				delegated('mousedown', button_5, (event) => event.preventDefault());

				delegated('click', button_5, () => {
					set(turnOpen, !get$1(turnOpen));
				});

				delegated('mousedown', button_9, (event) => event.preventDefault());

				delegated('click', button_9, () => {
					act((at) => duplicateBlock($$props.session, at));
				});

				delegated('mousedown', button_10, (event) => event.preventDefault());

				delegated('click', button_10, () => {
					act((at) => moveBlock($$props.session, at, -1));
				});

				delegated('mousedown', button_11, (event) => event.preventDefault());

				delegated('click', button_11, () => {
					act((at) => moveBlock($$props.session, at, 1));
				});

				delegated('mousedown', button_12, (event) => event.preventDefault());

				delegated('click', button_12, () => {
					act((at) => editRaw($$props.session, [...at.arrayPath, at.index]));
				});

				delegated('mousedown', button_13, (event) => event.preventDefault());

				delegated('click', button_13, () => {
					act((at) => deleteBlock($$props.session, at));
				});

				append($$anchor, div_6);
			};

			if_block(node_9, ($$render) => {
				if (get$1(menu)?.adding) $$render(consequent_7); else if (get$1(menu)) $$render(consequent_12, 1);
			});
		}

		append($$anchor, fragment_2);
		pop();
	}

	delegate(['mousedown', 'click', 'input', 'pointerdown', 'keydown']);

	var root$c = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <label class="vowel-row-name"> </label> <div class="vowel-row-value"><textarea class="vowel-field svelte-4djlkz" rows="1" spellcheck="true"></textarea></div> <button type="button" class="vowel-button icon-only vowel-row-remove" title="Remove"></button></div>`);
	var root_1$a = from_html(`<section class="vowel-notes svelte-4djlkz" data-vowel-client=""><h2 class="vowel-grey svelte-4djlkz"> </h2> <div class="vowel-rows"></div></section>`);

	const $$css$a = {
		hash: 'svelte-4djlkz',
		code: '.vowel-notes.svelte-4djlkz {margin-block-start:2rem;font:inherit;}h2.svelte-4djlkz {margin:0 0 0.5em;font:inherit;font-weight:bolder;}textarea.svelte-4djlkz {overflow:hidden;resize:none;}'
	};

	function Notes($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$a);

		// The page's footnotes, and its link references (the definitions that
		// `[text][label]` links point to), after the content, as rows of the
		// form's grid (chrome.js): the label, then the text, which grows to
		// fit it. The page shows footnotes at its end and link references
		// nowhere, so they are edited here, in place in the file.
		const visible = user_derived(() => app.notes.filter((note) => !note.deleted).map((note) => ({ note, parts: noteParts(note.markdown) })));

		const groups = user_derived(() => [
			{
				label: "Footnotes",
				icon: "definition",
				notes: get$1(visible).filter((item) => item.parts.kind === "footnote")
			},

			{
				label: "Link references",
				icon: "link",
				notes: get$1(visible).filter((item) => item.parts.kind === "link")
			}
		].filter((group) => group.notes.length));

		function grow(element) {
			const fit = () => {
				element.style.blockSize = "auto";
				element.style.blockSize = `${element.scrollHeight + 2}px`;
			};

			requestAnimationFrame(fit);
			element.addEventListener("input", fit);
		}

		// A footnote just inserted (actions.js) is focused, to write its text.
		user_effect(() => {
			const focus = (event) => requestAnimationFrame(() => document.querySelector(`.vowel-notes textarea[data-label="${CSS.escape(event.detail.label)}"]`)?.focus());

			window.addEventListener("vowel-open-notes", focus);

			return () => window.removeEventListener("vowel-open-notes", focus);
		});

		var fragment = comment();
		var node = first_child(fragment);

		each(node, 17, () => get$1(groups), (group) => group.label, ($$anchor, group) => {
			var section = root_1$a();
			var h2 = child(section);
			var text = only_child(h2, true);
			var div = sibling(h2, 2);

			each(div, 21, () => get$1(group).notes, ({ note, parts }) => note.key ?? note.id, ($$anchor, $$item) => {
				let note = () => get$1($$item).note;
				let parts = () => get$1($$item).parts;
				var div_1 = root$c();
				var span = child(div_1);

				html(span, () => ICONS[get$1(group).icon], true);

				var label = sibling(span, 2);
				var text_1 = only_child(label, true);
				var div_2 = sibling(label, 2);
				var textarea = child(div_2);
				attach(textarea, () => grow);

				var button = sibling(div_2, 2);

				html(button, () => ICONS.close, true);

				template_effect(() => {
					set_attribute(label, 'for', `vowel-note-${parts().label ?? ''}`);
					set_text(text_1, parts().label);
					set_attribute(textarea, 'id', `vowel-note-${parts().label ?? ''}`);
					set_attribute(textarea, 'data-label', parts().label);
					set_value(textarea, parts().body);
					set_attribute(button, 'aria-label', `Remove ${parts().label ?? ''}`);
				});

				delegated('input', textarea, (event) => (
					note().markdown = noteMarkdown(parts(), event.currentTarget.value)
				));

				delegated('click', button, () => (note().deleted = true));
				append($$anchor, div_1);
			});

			template_effect(() => {
				set_attribute(section, 'aria-label', get$1(group).label);
				set_text(text, get$1(group).label);
			});

			append($$anchor, section);
		});

		append($$anchor, fragment);
		pop();
	}

	delegate(['input', 'click']);

	var root$b = from_html(`<span class="where svelte-1t8dj7m"> </span>`);
	var root_1$9 = from_html(`<button type="button" role="option"><span class="icon svelte-1t8dj7m" aria-hidden="true"></span> <span class="name"> </span> <!></button>`);
	var root_2$9 = from_html(`<div class="vowel-linkmenu vowel-menu svelte-1t8dj7m" data-vowel-client="" role="listbox" tabindex="-1"><div class="heading svelte-1t8dj7m"> </div> <!></div>`);

	const $$css$9 = {
		hash: 'svelte-1t8dj7m',
		code: '.vowel-linkmenu.svelte-1t8dj7m {position:fixed;z-index:1000;inline-size:340px;max-block-size:300px;overflow:auto;padding:0.5em;}.heading.svelte-1t8dj7m {padding:8px 10px 6px;font-weight:600;color:color-mix(in oklab, currentColor 50%, transparent);}button.svelte-1t8dj7m {display:grid;grid-template-columns:1.5em 1fr;align-items:baseline;column-gap:0.5em;inline-size:100%;padding:6px 10px;text-align:start;color:inherit;background:none;border:0;border-radius:4px;cursor:pointer;font:inherit;}button.active.svelte-1t8dj7m {background:color-mix(in oklab, currentColor 8%, transparent);}.icon.svelte-1t8dj7m {display:flex;justify-content:center;grid-row:span 2;opacity:0.55;}.where.svelte-1t8dj7m {color:color-mix(in oklab, currentColor 55%, transparent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
	};

	function Picker($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$9);

		// The editor's one picker: a menu of what the page may link to, with
		// the same data, ranking, keyboard handling and look wherever it is
		// asked for (tasks/3-in-review/link-picker.md) - after `[[`, on a
		// directive line, and in the link bar. The caller says what the
		// items are and what choosing one does; everything else is here.
		//
		// `anchor` is where it opens: "caret" follows the text caret, an
		// element opens above or below that element. `at` is any value that
		// moves it - the caret's offset, the query - so a caller doesn't
		// reach in to reposition it.
		let items = prop($$props, 'items', 19, () => []),
			label = prop($$props, 'label', 3, "Link to a page"),
			anchor = prop($$props, 'anchor', 3, "caret"),
			at = prop($$props, 'at', 3, 0);

		const ICON = {
			page: "page",
			generated: "listing",
			file: "file",
			create: "filePlus"
		};

		let active = state(0);
		let position = state(proxy({ top: 0, left: 0 }));
		const WIDTH = 340;
		const HEIGHT = 300;

		// A new query starts at the first item, which is the best match.
		user_effect(() => {
			items();
			set(active, 0);
		});

		/** Opens where there is room: below what it belongs to, else above. */
		user_effect(() => {
			if (!items().length) return;

			at();

			requestAnimationFrame(() => {
				const rect = rectOf();

				if (!rect) return;

				const below = rect.bottom + 6;
				const top = below + HEIGHT > window.innerHeight ? Math.max(8, rect.top - HEIGHT - 6) : below;

				set(
					position,
					{
						top,
						left: Math.min(rect.left, window.innerWidth - WIDTH - 8)
					},
					true
				);
			});
		});

		function rectOf() {
			if (anchor() !== "caret") return anchor()?.getBoundingClientRect?.();

			const selection = window.getSelection();
			const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
			const rect = range?.getBoundingClientRect();

			// A collapsed range at the start of an empty node has no box.
			if (!rect || !rect.width && !rect.height && !rect.top) return null;

			return rect;
		}

		function choose(item) {
			$$props.onchoose?.(item);
		}

		function onkeydown(event) {
			// Enter and Tab also confirm a word an input method is composing.
			if (event.isComposing || !items().length) return;

			const keys = {
				ArrowDown: () => set(active, (get$1(active) + 1) % items().length),
				ArrowUp: () => set(active, (get$1(active) - 1 + items().length) % items().length),
				Enter: () => choose(items()[get$1(active)]),
				Tab: () => choose(items()[get$1(active)]),
				Escape: () => $$props.ondismiss?.()
			};

			const action = keys[event.key];

			if (!action) return;

			event.preventDefault();
			event.stopImmediatePropagation();
			action();
		}

		var fragment = comment();

		event('keydown', $window, onkeydown, true);

		var node = first_child(fragment);

		{
			var consequent_1 = ($$anchor) => {
				var div = root_2$9();
				var div_1 = child(div);
				var text = only_child(div_1, true);
				var node_1 = sibling(div_1, 2);

				each(node_1, 19, items, (item) => item.id, ($$anchor, item, index) => {
					var button = root_1$9();
					let classes;
					var span = child(button);

					html(span, () => ICONS[ICON[get$1(item).kind]] ?? "", true);

					var span_1 = sibling(span, 2);
					var text_1 = only_child(span_1, true);
					var node_2 = sibling(span_1, 2);

					{
						var consequent = ($$anchor) => {
							var span_2 = root$b();
							var text_2 = only_child(span_2, true);

							template_effect(() => set_text(text_2, get$1(item).where));
							append($$anchor, span_2);
						};

						if_block(node_2, ($$render) => {
							if (get$1(item).where) $$render(consequent);
						});
					}

					template_effect(() => {
						set_attribute(button, 'aria-selected', get$1(index) === get$1(active));
						classes = set_class(button, 1, 'svelte-1t8dj7m', null, classes, { active: get$1(index) === get$1(active) });
						set_text(text_1, get$1(item).name);
					});

					delegated('mousedown', button, (event) => event.preventDefault());
					delegated('click', button, () => choose(get$1(item)));
					event('mouseenter', button, () => set(active, get$1(index), true));
					append($$anchor, button);
				});

				template_effect(() => {
					set_style(div, `top: ${get$1(position).top ?? ''}px; left: ${get$1(position).left ?? ''}px`);
					set_attribute(div, 'aria-label', label());
					set_text(text, label());
				});

				append($$anchor, div);
			};

			if_block(node, ($$render) => {
				if (items().length) $$render(consequent_1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['mousedown', 'click']);

	function LinkMenu($$anchor, $$props) {
		push($$props, true);

		// The picker's two triggers in the page itself: `[[`, which inserts a
		// wikilink, and a line that is a path (`./`, `../`, `~/` or `/`),
		// which inserts what a card or a listing names
		// (tasks/3-in-review/link-picker.md). The link bar is the third,
		// in Dialogs.svelte; all three share Picker.svelte and links.js.
		let dismissedAt = state(null);

		let entries = state(proxy([]));
		let headings = state(proxy([]));

		// A build is the one thing that changes what the picker may offer,
		// so the asks run again after one (links.js caches them otherwise).
		let built = state(0);

		user_effect(() => onSiteChange(() => set(built, get$1(built) + 1)));

		/** The caret, when it is in a collapsed text selection. */
		const caret = user_derived(() => {
			const selection = $$props.session?.selection;

			if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null;

			return {
				path: selection.path,
				offset: selection.anchor_offset,
				value: $$props.session.get(selection.path)
			};
		});

		/** `[[`, and what has been typed after it. */
		const wikilink = user_derived(() => {
			if (!get$1(caret) || !$$props.session.inspect(get$1(caret).path)?.mark_types?.includes("wikilink")) return null;

			const before = get$1(caret).value.content.slice(0, get$1(caret).offset);
			const match = before.match(/(?<!!)\[\[([^\[\]\n|]*)$/);

			if (!match) return null;

			const start = get$1(caret).offset - match[0].length;

			return {
				trigger: "wikilink",
				query: match[1],
				start,
				key: `[[ ${get$1(caret).path.join(".")}:${start}`
			};
		});

		/**
		 * A paragraph that is one path, with the caret at its end: a card, or
		 * a listing once globs are picked too. A `/` path names what the
		 * build publishes, so it is completed with urls; `./`, `../` and
		 * `~/` name source files (writeRules.js, DIRECTIVE_PATH).
		 */
		const directive = user_derived(() => {
			if (!get$1(caret) || get$1(caret).offset !== get$1(caret).value.content.length) return null;

			const owner = $$props.session.get(get$1(caret).path.slice(0, -1));

			if (owner?.type !== "paragraph" || get$1(caret).value.marks?.length) return null;

			const text = get$1(caret).value.content;

			if (!DIRECTIVE_PATH.test(text)) return null;

			const prefix = text.match(/^(\/|\.\.?\/|~\/)/)[1];

			return {
				trigger: prefix === "/" ? "url" : "path",
				prefix,
				query: text.slice(prefix.length),
				start: 0,
				key: `path ${get$1(caret).path.join(".")}`
			};
		});

		const open = user_derived(() => {
			const state = get$1(wikilink) ?? get$1(directive);

			if (!state || get$1(dismissedAt) === state.key) return null;

			return state;
		});

		// A page made since the last opening is in the list: the list is
		// dropped whenever a build happens (links.js).
		user_effect(() => {
			const trigger = get$1(open)?.trigger;

			if (!trigger) return;

			get$1(built);
			linkList(trigger, app.path).then((result) => set(entries, result, true));
		});

		/** `[[Guide#` asks for that page's headings, so the first list stays small. */
		const section = user_derived(() => get$1(open)?.trigger === "wikilink" ? sectionOf(get$1(entries), get$1(open).query) : null);

		user_effect(() => {
			const page = get$1(section)?.page;

			if (!page) return;

			get$1(built);
			headingList(page).then((result) => set(headings, result, true));
		});

		const items = user_derived(() => {
			if (!get$1(open)) return [];
			if (get$1(section)) return headingItems(get$1(headings), get$1(section).query);

			const ranked = rankLinks(get$1(entries), get$1(open).query).map(linkItem);

			if (get$1(open).trigger !== "wikilink") return ranked;

			const typed = get$1(open).query.trim();
			const exact = get$1(entries).some((entry) => entry.name.toLowerCase() === typed.toLowerCase());

			return typed && !exact
				? [
					...ranked,
					{
						id: `create ${typed}`,
						kind: "create",
						name: `New page “${typed}”`,
						where: ""
					}
				]
				: ranked;
		});

		const label = user_derived(() => get$1(section)
			? "Link to a heading"
			: get$1(open)?.trigger === "wikilink" ? "Link to a page" : "A page to show");

		/** The page's folder, which a `./` path is written from. */
		function folderOf(file) {
			return file?.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "";
		}

		/**
		 * One page's file as a path from another's folder: `./post.md` in the
		 * same folder, `../about.md` above it. The way an author writes one,
		 * so what the picker inserts is what they would have typed.
		 */
		function relativeTo(file, folder) {
			const to = file.split("/");
			const from = folder ? folder.split("/") : [];
			const shared = from.findIndex((segment, index) => segment !== to[index]);
			const common = shared === -1 ? from.length : shared;
			const rest = to.slice(common).join("/");
			const up = from.length - common;

			return up ? ("../").repeat(up) + rest : `./${rest}`;
		}

		/** What a directive line becomes when an entry is chosen. */
		function pathFor(entry, prefix) {
			if (prefix === "/") return entry.url;
			if (prefix === "~/") return `~/${entry.file}`;

			return relativeTo(entry.file, folderOf(app.path));
		}

		/** Replaces the typed `[[query` with a wikilink to the name. */
		function insertWikilink(name) {
			const { path, value } = get$1(caret);
			const start = get$1(open).start;
			const shift = get$1(caret).offset - start - name.length;
			const id = $$props.session.generate_id();

			const marks = value.marks.filter((mark) => mark.end_offset <= start || mark.start_offset >= get$1(caret).offset).map((mark) => mark.start_offset >= get$1(caret).offset
				? {
					...mark,
					start_offset: mark.start_offset - shift,
					end_offset: mark.end_offset - shift
				}
				: mark);

			const tr = $$props.session.tr;

			tr.create({ id, type: "wikilink", target: name });

			tr.set(path, {
				...value,
				content: value.content.slice(0, start) + name + value.content.slice(get$1(caret).offset),
				marks: [
					...marks,
					{
						start_offset: start,
						end_offset: start + name.length,
						node_id: id
					}
				].sort((a, b) => a.start_offset - b.start_offset)
			});

			const after = start + name.length;

			tr.set_selection({
				type: "text",
				path,
				anchor_offset: after,
				focus_offset: after
			});

			$$props.session.apply(tr);
		}

		/** Replaces the typed path with the one chosen: the line is the path. */
		function insertPath(text) {
			const { path, value } = get$1(caret);
			const tr = $$props.session.tr;

			tr.set(path, { ...value, content: text, marks: [] });

			tr.set_selection({
				type: "text",
				path,
				anchor_offset: text.length,
				focus_offset: text.length
			});

			$$props.session.apply(tr);
		}

		async function choose(item) {
			if (item.heading) {
				const [name] = get$1(open).query.split("#");

				insertWikilink(`${name.trim()}#${item.heading.text}`);

				return;
			}

			if (get$1(open).trigger !== "wikilink") {
				const text = pathFor(item.entry, get$1(open).prefix);

				if (text) insertPath(text);

				return;
			}

			if (item.kind !== "create") {
				insertWikilink(item.entry.name);

				return;
			}

			const typed = get$1(open).query.trim();

			insertWikilink(typed);

			const result = await command("editor-create", { folder: folderOf(app.path), title: typed }).catch((error) => ({ error: "failed", message: error.message }));

			if (result.error) toast(result.message, "error"); else toast(`Created ${result.path}.`);
		}

		var fragment = comment();
		var node = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				Picker($$anchor, {
					get items() {
						return get$1(items);
					},

					get label() {
						return get$1(label);
					},

					get at() {
						return get$1(open).query;
					},
					onchoose: choose,
					ondismiss: () => set(dismissedAt, get$1(open).key, true)
				});
			};

			if_block(node, ($$render) => {
				if (get$1(open)) $$render(consequent);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	const LOOKS_LIKE = /^(>|\[!|[-*+] |\d+[.)] |#{1,6} |\*\*\*|___|~~~|```|!\[|<[A-Za-z!]|\/\S*$|\.\.?\/\S+$|~\/\S+$|\|.*\|$|https?:\/\/\S+$)/;
	function typedAtCaret(session) {
	  const selection = session?.selection;
	  if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null
	  const ownerPath = selection.path.slice(0, -1);
	  const owner = session.get(ownerPath);
	  if (owner?.type !== "paragraph" || owner.content.marks.length) return null
	  const text = owner.content.content;
	  if (selection.anchor_offset !== text.length || !LOOKS_LIKE.test(text)) return null
	  const own = { arrayPath: ownerPath.slice(0, -1), index: ownerPath.at(-1) };
	  const parentPath = own.arrayPath.slice(0, -1);
	  const parent = session.get(parentPath);
	  const quoted = parent?.type === "blockquote" && parent.body.nodes.length === 1;
	  const alert = !quoted && /^\[![A-Za-z][\w-]*\]/.test(text);
	  return {
	    own,
	    place: quoted ? { arrayPath: parentPath.slice(0, -1), index: parentPath.at(-1) } : own,
	    markdown: quoted || alert ? `> ${text}` : text
	  }
	}
	async function typeBlock(session, typed) {
	  const doc = session.doc;
	  const built = tableFromRow(typed.markdown) ?? await parsed(typed.markdown);
	  if (session.doc !== doc) return
	  const { arrayPath, index } = typed.place;
	  const allowed = session.inspect(arrayPath)?.node_types ?? [];
	  const first = built?.nodes[built.ids[0]];
	  const changed = built && !(built.ids.length === 1 && first.type === "paragraph");
	  if (!changed || !built.ids.every(id => allowed.includes(built.nodes[id].type))) {
	    insertParagraphAfter(session, typed.own);
	    return
	  }
	  const tr = session.tr;
	  replaceBlock(tr, arrayPath, index, built.nodes, built.ids);
	  const last = built.ids.length - 1;
	  const lastNode = built.nodes[built.ids[last]];
	  const lookup = id => built.nodes[id] ?? session.doc.nodes[id];
	  if (lastNode.type === "alert" && !lastNode.body.nodes.length) {
	    const blockPath = [...arrayPath, index + last];
	    const id = generateId();
	    tr.create({ id, type: "paragraph", content: emptyText() });
	    tr.set([...blockPath, "body"], { ...lastNode.body, nodes: [id] });
	    caretAt(tr, [...blockPath, "body", 0, "content"], 0);
	  } else if (lastNode.type === "code_block") {
	    caretAt(tr, [...arrayPath, index + last, "code"], 0);
	  } else if (lastNode.type === "list" || lastNode.type === "alert") {
	    const blockPath = [...arrayPath, index + last];
	    const textPath = lastNode.type === "list"
	      ? [...blockPath, "items", lastNode.items.nodes.length - 1, "content"]
	      : textPathIn(blockPath, lastNode, lookup);
	    const end = textPath ? textOf(textPath, blockPath, lastNode, lookup) : 0;
	    caretAt(tr, textPath, end, blockPath);
	  } else {
	    const id = generateId();
	    insertBlocks(tr, arrayPath, index + last, { [id]: { id, type: "paragraph", content: emptyText() } }, [id]);
	    caretAt(tr, [...arrayPath, index + last + 1, "content"], 0);
	  }
	  session.apply(tr);
	}
	function textOf(textPath, blockPath, node, lookup) {
	  const rest = textPath.slice(blockPath.length);
	  const value = rest.reduce((current, key) => {
	    if (current === undefined) return undefined
	    if (typeof key === "number") return lookup(current.nodes[key])
	    return current[key]
	  }, node);
	  return value?.content?.length ?? 0
	}
	async function parsed(markdown) {
	  const result = await command("editor-parse", { markdown }).catch(() => ({ blocks: [] }));
	  const blocks = result.blocks.filter(block => block.type !== "footnoteDefinition" && block.type !== "definition");
	  return blocks.length ? blocksFromParsed(blocks) : null
	}

	var root$a = from_html(`<!> <!> <!> <!> <!>`, 1);

	const $$css$8 = {
		hash: 'svelte-1t9rrf1',
		code: '\n  /* Svedit\'s root takes section#content\'s place in <main>, so it takes\n     page.css\'s rule for it too. Svedit names every element of its own\n     as an anchor, inline, so the caret\'s boundary is its root. */main>.svedit {min-inline-size:0;anchor-name:--vowel-editor;}\n\n  /* Svedit\'s accent, which it reads and never sets: without it a text\n     selection had no color at all. The theme\'s link color, else the\n     system\'s selection color. Svedit\'s dashed markers between blocks\n     stay unpainted, as they were: the handle\'s "+" adds a block, and the\n     page should look as it is published. */.svedit {--editing: var(--color-link-body, Highlight);--editing-muted: color-mix(in oklab, var(--editing) 28%, transparent);--editing-stroke: var(--editing);--node-caret-gap-color: transparent;}\n\n  /* The blocks look as the page does: every rule here is about editing\n     itself, never the page\'s typography. */.svedit,\n  .svedit [contenteditable] {outline:none;}.svedit [data-type="node_array"] {--node-caret-boundary-x: --vowel-editor;}\n\n  /* The theme lays out a list\'s items, and a quote\'s and an alert\'s\n     blocks, as a flex column with a gap. Svedit\'s node array stands\n     between them and their blocks, so it takes the same layout, and\n     the gap the theme (or the author) gave its parent. section#content\n     is a node array itself, and needs nothing. */.svedit :is(blockquote, aside, ul, ol) > [data-type="node_array"] {display:flex;flex-direction:column;gap:inherit;}.svedit [data-placeholder]:empty::before,\n  .svedit .placeholder {color:color-mix(in oklab, currentColor 35%, transparent);}.svedit li[data-type="node"] {display:list-item;}.svedit :is(.vowel-wikilink, .vowel-hashtag) {color:var(--color-link-body, LinkText);text-decoration:underline;text-decoration-color:color-mix(in oklab, currentColor 35%, transparent);text-underline-offset:0.2em;cursor:text;}\n\n  /* A footnote shows its label, raised, as the page shows its number. */.svedit sup.vowel-footnote {color:var(--color-link-body, LinkText);}.svedit .vowel-wikilink.unresolved {text-decoration-style:dashed;opacity:0.75;}.svedit .vowel-link {color:var(--color-link, LinkText);text-decoration:underline;text-underline-offset:0.15em;cursor:text;}.svedit .vowel-raw,\n  .svedit .vowel-image {position:relative;margin:0;border-radius:4px;outline:1px solid transparent;transition:outline-color 120ms, background 120ms;}.svedit .vowel-raw:hover,\n  .svedit .vowel-image:hover {outline-color:color-mix(in oklab, currentColor 15%, transparent);background:color-mix(in oklab, currentColor 3%, transparent);}.svedit .vowel-raw-source {margin:0;padding:0.75em 1em;font-size:0.85em;white-space:pre-wrap;opacity:0.75;background:color-mix(in oklab, currentColor 5%, transparent);border-radius:4px;}.svedit .vowel-raw-edit {position:absolute;inset-block-start:6px;inset-inline-end:6px;padding:4px 10px;font:inherit;font-weight:500;color:var(--color-text-body, CanvasText);background:var(--color-background-menu, Canvas);border:1px solid color-mix(in oklab, currentColor 16%, transparent);border-radius:4px;box-shadow:0 1px 2px rgb(15 15 15 / 0.1);opacity:0;cursor:pointer;transition:opacity 120ms;}\n\n  /* Shown on hover where there is a pointer, and to the keyboard;\n     always on a touch screen. */.svedit .vowel-raw:hover .vowel-raw-edit,\n  .svedit .vowel-image:hover .vowel-raw-edit,\n  .svedit .vowel-raw-edit:focus-visible {opacity:1;}\n\n  @media (hover: none) {.svedit .vowel-raw-edit {opacity:1;}\n  }\n\n  @media (prefers-reduced-motion: reduce) {.svedit .vowel-raw,\n    .svedit .vowel-image,\n    .svedit .vowel-raw-edit {transition:none;}\n  }.svedit .vowel-image img {max-inline-size:100%;block-size:auto;}.svedit .vowel-image-empty {padding:2em;text-align:center;font:inherit;opacity:0.6;background:color-mix(in oklab, currentColor 5%, transparent);border-radius:4px;}\n\n  /* A block\'s options (BlockBar.svelte): a bar anchored above the\n     block, shown while the pointer, focus, the caret or the selection is\n     in it. It is placed on the block\'s own anchor, which Svedit names\n     after its path: Svedit keeps every node static, so no node can be\n     the bar\'s containing block. Its surface is the menubar\'s\n     (.vowel-surface, chrome.js). */.svedit .vowel-block-bar {position:absolute;z-index:3;position-area:block-start span-inline-end;margin-block-end:8px;display:flex;gap:1ch;align-items:center;max-inline-size:anchor-size(inline);padding:0.5em 1ch;font:0.875rem/1.4 system-ui, sans-serif;font-style:normal;font-weight:normal;letter-spacing:normal;text-transform:none;white-space:nowrap;color:color-mix(in oklab, var(--color-text-body, CanvasText) 75%, transparent);\n    /* Transparent, not hidden, so Tab and the block menu\'s Options can\n       focus it, which shows it. Hidden after a pause, so a pointer that\n       strays on its way to the bar doesn\'t lose it. */opacity:0;pointer-events:none;transition:opacity 0.15s 0.3s;\n\n    /* This strip fills the gap to the block, so the pointer stays over\n       the block on its way up. */&::after {content:"";position:absolute;inset-inline:0;inset-block-start:100%;block-size:12px;}& label {display:flex;gap:6px;align-items:center;}& input {font:inherit;}}.svedit :is(:hover, :focus-within)>.vowel-block-bar,\n  .svedit .vowel-block-bar.active,\n  .svedit .vowel-block-bar:focus-within {opacity:1;pointer-events:auto;transition-delay:0s;}'
	};

	function Editor($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$8);

		// Mounted by main.js where section#content was, and with no element of
		// its own: the page's blocks are section#content's children again
		// (nodes/Page.svelte), inside Svedit's two root elements. Remounted whenever app.version changes (a rebuild of the
		// document from the file), so a session never outlives its document.
		const key_mapper = new KeyMapper();

		setContext("key_mapper", key_mapper);

		const session = user_derived(() => app.session);

		// Markdown shortcuts at the start of a paragraph, as Notion takes them:
		// "# " is a heading, "- " a list, "[ ] " a to-do, "> " a quote,
		// "---" a divider. They only fire as the characters are typed, at the
		// caret. An alert and a code block wait for Enter (typed.js), so the
		// marker's line can hold an alert's title or a code block's language. Headings by
		// their markdown level: the page's title is its only h1, so "# " is a
		// level-2 heading too. Any other block is made by Enter (typed.js).
		const SHORTCUTS = [
			[/^#{1,2} $/, "heading2"],
			[/^### $/, "heading3"],
			[/^#### $/, "heading4"],
			[/^(#{5,6}) $/, "heading"],
			[/^\[([ xX]?)\] $/, "todo"],
			[/^[-*+] $/, "bulleted"],
			[/^(\d+)[.)] $/, "numbered"],
			[/^> $/, "quote"],
			[/^(---|\*\*\*|___)$/, "divider", true]
		];

		/**
		 * What a shortcut's match sets besides its kind: a heading's level, a
		 * to-do's check, a list's first number.
		 */
		function refine(place, kind, match) {
			const blockPath = [...place.arrayPath, place.index];

			const sets = ({
				heading: () => [[["level"], match[1].length]],
				todo: () => match[1].trim() ? [[["items", 0, "checked"], true]] : [],
				numbered: () => Number(match[1]) !== 1 ? [[["start"], Number(match[1])]] : []
			})[kind]?.() ?? [];

			if (!sets.length) return;

			const tr = get$1(session).tr;

			for (const [key, value] of sets) tr.set([...blockPath, ...key], value);

			get$1(session).apply(tr);
		}

		/** The kind turnInto makes for a shortcut's kind. */
		const BUILDS = { heading: "heading4" };

		// Inline marks typed as markdown become marks when they close:
		// **bold**, *italic* or _italic_, `code`, ~~struck~~, ==highlighted==.
		const INLINE = [
			[/(\*\*|__)([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "strong"],
			[
				/(?<![*_\w])([*_])([^*_\s](?:[^*_]*[^*_\s])?)\1$/,
				"emphasis"
			],
			[/(`)([^`]+)`$/, "inline_code"],
			[/(~~)([^~\s](?:[^~]*[^~\s])?)~~$/, "strikethrough"],
			[/(==)([^=\s](?:[^=]*[^=\s])?)==$/, "highlight"]
		];

		/**
		 * Marks a range of text that is typed out, replacing it with `shown`:
		 * a closed `[[wikilink]]` becomes its label, a `#tag` stays itself.
		 */
		function markTyped(selection, value, start, end, shown, mark, caretAfter) {
			if (value.marks.some((existing) => existing.end_offset > start && existing.start_offset < end)) return false;

			const shift = end - start - shown.length;
			const content = value.content.slice(0, start) + shown + value.content.slice(end);

			const marks = value.marks.map((existing) => existing.start_offset >= end
				? {
					...existing,
					start_offset: existing.start_offset - shift,
					end_offset: existing.end_offset - shift
				}
				: existing);

			const id = get$1(session).generate_id();
			const tr = get$1(session).tr;

			tr.create({ id, ...mark });

			tr.set(selection.path, {
				...value,
				content,
				marks: [
					...marks,
					{
						start_offset: start,
						end_offset: start + shown.length,
						node_id: id
					}
				].sort((a, b) => a.start_offset - b.start_offset)
			});

			const caret = caretAfter - shift;

			tr.set_selection({
				type: "text",
				path: selection.path,
				anchor_offset: caret,
				focus_offset: caret
			});

			get$1(session).apply(tr);

			return true;
		}

		function inlineShortcut(selection) {
			const value = get$1(session).get(selection.path);
			const allowed = get$1(session).inspect(selection.path)?.mark_types ?? [];
			const caret = selection.anchor_offset;
			const before = value.content.slice(0, caret);

			// `[[Name]]` or `[[Name|words]]` closed: a wikilink showing its words.
			const wikilink = allowed.includes("wikilink") && before.match(/(?<!!)\[\[([^\[\]\n|]+)(?:\|([^\[\]\n]+))?\]\]$/);

			if (wikilink) {
				const start = caret - wikilink[0].length;

				return markTyped(selection, value, start, caret, wikilink[2] ?? wikilink[1].trim(), { type: "wikilink", target: wikilink[1].trim() }, caret);
			}

			// `[^label]` closed: a footnote showing its label, or a citation,
			// `[^source|comment]`, showing its comment or its source's name.
			const footnote = allowed.includes("footnote") && before.match(/\[\^([^\[\]\s|]+)(?:\|([^\[\]]+))?\]$/);

			if (footnote) {
				const start = caret - footnote[0].length;
				const cited = (/^(https?:\/\/|~\/|\.\.?\/)/).test(footnote[1]);

				const mark = cited
					? {
						type: "footnote",
						source: footnote[1],
						comment: footnote[2]?.trim() ?? ""
					}
					: { type: "footnote" };

				const shown = cited
					? citationText(footnote[1], footnote[2] ?? "")
					: footnote[1];

				return markTyped(selection, value, start, caret, shown, mark, caret);
			}

			// `#tag` ended by a space or punctuation, as the build reads one.
			const hashtag = allowed.includes("hashtag") && before.match(/(?:^|\s)(#[\w\-\/]*\w)[^\w\-\/]$/);

			if (hashtag) {
				const end = caret - 1;
				const start = end - hashtag[1].length;

				if (markTyped(selection, value, start, end, hashtag[1], { type: "hashtag" }, caret)) return true;
			}

			for (const [pattern, type] of INLINE) {
				if (!allowed.includes(type)) continue;

				const match = before.match(pattern);

				if (!match) continue;

				const delimiter = match[1].length;
				const start = caret - match[0].length;
				const innerEnd = start + match[2].length;

				if (value.marks.some((mark) => mark.end_offset > start && mark.start_offset < caret)) continue;

				const content = value.content.slice(0, start) + match[2] + value.content.slice(caret);
				const shift = delimiter * 2;

				const marks = value.marks.map((mark) => mark.start_offset >= caret
					? {
						...mark,
						start_offset: mark.start_offset - shift,
						end_offset: mark.end_offset - shift
					}
					: mark);

				const id = get$1(session).generate_id();
				const tr = get$1(session).tr;

				tr.create({ id, type });

				tr.set(selection.path, {
					...value,
					content,
					marks: [
						...marks,
						{ start_offset: start, end_offset: innerEnd, node_id: id }
					].sort((a, b) => a.start_offset - b.start_offset)
				});

				tr.set_selection({
					type: "text",
					path: selection.path,
					anchor_offset: innerEnd,
					focus_offset: innerEnd
				});

				get$1(session).apply(tr);

				return true;
			}

			return false;
		}

		// Shortcuts are for typing: a caret moved after "**bold**" or "#tag"
		// that was already there changes nothing.
		let typedIn = null;

		user_effect(() => {
			const doc = get$1(session)?.doc;
			const selection = get$1(session)?.selection;

			if (!doc || selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return;

			const changed = typedIn !== null && typedIn !== doc;

			typedIn = doc;

			if (!changed) return;

			untrack(() => {
				if (get$1(session).inspect(selection.path)?.mark_types?.length && inlineShortcut(selection)) return;

				const ownerPath = selection.path.slice(0, -1);
				const owner = get$1(session).get(ownerPath);

				if (owner?.type === "list_item") return taskShortcut(ownerPath, owner, selection);
				if (owner?.type !== "paragraph") return;

				const text = owner.content.content;
				const prefix = text.slice(0, selection.anchor_offset);

				for (const [pattern, kind, whole] of SHORTCUTS) {
					const match = prefix.match(pattern);

					if (!match || whole && text !== prefix) continue;

					const shift = prefix.length;
					const tr = get$1(session).tr;

					tr.set([...ownerPath, "content"], {
						...owner.content,
						content: text.slice(shift),
						marks: owner.content.marks.map((mark) => ({
							...mark,
							start_offset: mark.start_offset - shift,
							end_offset: mark.end_offset - shift
						})).filter((mark) => mark.start_offset >= 0)
					});

					tr.set_selection({
						type: "text",
						path: selection.path,
						anchor_offset: 0,
						focus_offset: 0
					});

					get$1(session).apply(tr);

					const place = { arrayPath: ownerPath.slice(0, -1), index: ownerPath.at(-1) };

					turnInto(get$1(session), place, BUILDS[kind] ?? kind);
					refine(place, kind, match);

					return;
				}
			});
		});

		/** "[ ] " or "[x] " at the start of a list item makes it a to-do. */
		function taskShortcut(ownerPath, owner, selection) {
			const prefix = owner.content.content.slice(0, selection.anchor_offset);
			const match = !owner.task && prefix.match(/^\[([ xX]?)\] $/);

			if (!match) return;

			const shift = prefix.length;
			const tr = get$1(session).tr;

			tr.set([...ownerPath, "content"], {
				...owner.content,
				content: owner.content.content.slice(shift),
				marks: owner.content.marks.map((mark) => ({
					...mark,
					start_offset: mark.start_offset - shift,
					end_offset: mark.end_offset - shift
				})).filter((mark) => mark.start_offset >= 0)
			});

			tr.set([...ownerPath, "task"], true);
			tr.set([...ownerPath, "checked"], Boolean(match[1].trim()));

			tr.set_selection({
				type: "text",
				path: selection.path,
				anchor_offset: 0,
				focus_offset: 0
			});

			get$1(session).apply(tr);
		}

		/** Enter at the end of a paragraph typed as a block makes the block. */
		function onEnter(event) {
			if (event.key !== "Enter" || event.isComposing || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
			if (!event.target.closest?.(".svedit") || event.target.closest(".vowel-block-bar")) return;

			const typed = typedAtCaret(get$1(session));

			if (!typed) return;

			event.preventDefault();
			event.stopImmediatePropagation();
			typeBlock(get$1(session), typed);
		}

		// A click on a link follows it, as on the page, after saving: a
		// wikilink or hashtag to its page (or to making it), a link to this
		// site in place, and one to another site in a new tab. With ⌘ or Ctrl
		// any link opens in a new tab. A link's text and address are edited
		// with ⌘K or the format bar.
		function onclick(event) {
			// A footnote opens its link and label to edit.
			const note = event.target.closest?.(".vowel-footnote");

			if (note) {
				const path = note.closest("[data-path]")?.dataset.path.split("__").map((part) => (/^\d+$/).test(part) ? Number(part) : part);

				window.dispatchEvent(new CustomEvent("vowel-edit-footnote", { detail: { id: note.dataset.nodeId, path } }));

				return;
			}

			const internal = event.target.closest?.(".vowel-wikilink, .vowel-hashtag");

			if (internal) {
				event.preventDefault();
				openInternal(internal);

				return;
			}

			const link = event.target.closest?.(".vowel-link, [data-vowel-raw] a[href]");

			if (!link) return;

			const href = link.dataset.href ?? link.getAttribute("href");

			if (!href) return;

			event.preventDefault();

			const url = new URL(href, location.href);

			if (event.metaKey || event.ctrlKey || url.origin !== location.origin || link.target === "_blank") {
				window.open(url.href, "_blank", "noopener");

				return;
			}

			follow(url.href);
		}

		async function follow(href) {
			if (dirtyState()) await save();

			location.href = href;
		}

		// Files dropped onto the page are uploaded beside it.
		function ondrop(event) {
			const files = [...event.dataTransfer?.files ?? []];

			if (!files.length) return;

			event.preventDefault();
			event.stopPropagation();
			uploadImages(files);
		}

		function ondragover(event) {
			if (event.dataTransfer?.types?.includes("Files")) event.preventDefault();
		}

		// Whether focus is in the page's text, a block's bar included, for
		// the bars (BlockBar.svelte). A click on nothing focusable is a
		// focusout with no next element. A focused element Svelte removes
		// fires a focusout during the update, where state can't be set, so
		// it is set after it.
		user_effect(() => {
			const track = (event) => {
				const next = event.type === "focusin" ? event.target : event.relatedTarget;

				queueMicrotask(() => ui.typing = Boolean(next?.closest?.(".svedit-canvas")));
			};

			document.addEventListener("focusin", track);
			document.addEventListener("focusout", track);

			return () => {
				document.removeEventListener("focusin", track);
				document.removeEventListener("focusout", track);
			};
		});

		// The editor has no element of its own to listen on, so these listen
		// on the document, for events inside Svedit's root.
		user_effect(() => {
			const inside = (handler) => (event) => {
				if (event.target.closest?.(".svedit")) handler(event);
			};

			const listeners = [
				["click", inside(onclick), false],
				["drop", inside(ondrop), true],
				["dragover", inside(ondragover), false]
			];

			for (const [type, listener, capture] of listeners) document.addEventListener(type, listener, capture);

			return () => {
				for (const [type, listener, capture] of listeners) document.removeEventListener(type, listener, capture);
			};
		});

		var fragment = root$a();

		event('keydown', $window, onEnter, true);
		event('keydown', $window, (event) => key_mapper.handle_keydown(event));

		var node = first_child(fragment);

		key(node, () => app.version, ($$anchor) => {
			{
				let $0 = user_derived(() => [get$1(session).doc.document_id]);

				Svedit($$anchor, {
					get session() {
						return get$1(session);
					},
					editable: true,
					get path() {
						return get$1($0);
					}
				});
			}
		});

		var node_1 = sibling(node, 2);

		Notes(node_1, {});

		var node_2 = sibling(node_1, 2);

		LinkMenu(node_2, {
			get session() {
				return get$1(session);
			}
		});

		var node_3 = sibling(node_2, 2);

		FormatBar(node_3, {
			get session() {
				return get$1(session);
			}
		});

		var node_4 = sibling(node_3, 2);

		BlockHandle(node_4, {
			get session() {
				return get$1(session);
			}
		});

		append($$anchor, fragment);
		pop();
	}

	var rest_excludes = new Set([
		'$$slots',
		'$$events',
		'$$legacy',
		'value',
		'tag',
		'multiline',
		'placeholder',
		'onchange',
		'onblur',
		'label',
		'class'
	]);

	function Editable($$anchor, $$props) {
		push($$props, true);

		// Text edited in place, in the element the page shows it in. Its text
		// is set once, when it is made (remount to show a new value), so the
		// caret is never moved by a re-render. Enter ends a one-line value.
		let value = prop($$props, 'value', 3, ""),
			tag = prop($$props, 'tag', 3, "span"),
			multiline = prop($$props, 'multiline', 3, false),
			placeholder = prop($$props, 'placeholder', 3, "Empty"),
			onblur = prop($$props, 'onblur', 3, () => {}),
			label = prop($$props, 'label', 3, ""),
			className = prop($$props, 'class', 3, ""),
			rest = rest_props($$props, rest_excludes);

		function text(element) {
			element.textContent = untrack(() => value() ?? "");
		}

		function onkeydown(event) {
			if (event.key === "Enter" && !multiline() && !event.isComposing) {
				event.preventDefault();
				event.currentTarget.blur();
			}

			if (event.key === "Escape") event.currentTarget.blur();
		}

		var fragment = comment();
		var node = first_child(fragment);

		element(node, tag, false, ($$element, $$anchor) => {
			attach($$element, () => text);

			var event_handler = (event) => $$props.onchange(event.currentTarget.textContent);
			var event_handler_1 = (event) => onblur()(event.currentTarget.textContent);

			attribute_effect($$element, () => ({
				class: `vowel-editable ${className() ?? ''}`,
				contenteditable: 'plaintext-only',
				role: 'textbox',
				tabindex: '0',
				'aria-label': label(),
				'aria-multiline': multiline(),
				'data-placeholder': placeholder(),
				spellcheck: 'true',
				...rest,
				oninput: event_handler,
				onblur: event_handler_1,
				onkeydown
			}));
		});

		append($$anchor, fragment);
		pop();
	}

	const SHOWN_KEYS = ["slogan", "date", "image", "description", "tags"];
	const COMPANIONS = ["image_alt"];
	function isShown(key) {
	  if (key === "title" || COMPANIONS.includes(key)) return false
	  if (SHOWN_KEYS.includes(key)) return true
	  if (key === "status") {
	    const status = key in app.data ? app.data.status : app.edits.set.status;
	    return !app.statuses.includes(status)
	  }
	  return !app.expected.includes(key)
	}
	const isOption = (key) => key !== "title" && !COMPANIONS.includes(key) && !isShown(key);

	const PAGE_PROPERTIES = [
	  { key: "description", kind: "long" },
	  { key: "date", kind: "date" },
	  { key: "tags", kind: "tags" },
	  { key: "status", kind: "select", options: ["published", "draft", "hidden"], default: "draft" },
	  { key: "slogan", kind: "text" },
	  { key: "image", kind: "text" },
	  { key: "image_alt", kind: "text" },
	  { key: "icon", kind: "text" },
	  { key: "breadcrumb", kind: "text" },
	  { key: "aliases", kind: "tags" },
	  { key: "styles", kind: "tags" },
	  { key: "position", kind: "number" },
	  { key: "html_file", kind: "boolean", default: false },
	  { key: "local_nav_item", kind: "boolean", default: false },
	  { key: "global_nav_item", kind: "boolean", default: false },
	  { key: "rss_item", kind: "boolean", default: false },
	  { key: "sitemap_item", kind: "boolean", default: false },
	  { key: "markdown_mirror", kind: "boolean", default: true },
	  { key: "shoutout", kind: "boolean", default: false }
	];
	const SETTINGS_PROPERTIES = [
	  { key: "name", kind: "text", root: true },
	  { key: "domain", kind: "text", root: true },
	  { key: "author", kind: "text" },
	  { key: "theme", kind: "theme", fallback: "blog" },
	  { key: "logo", kind: "text" },
	  { key: "wordmark", kind: "text" },
	  { key: "icon", kind: "text" },
	  { key: "fallback_image", kind: "text" },
	  { key: "social_links", kind: "objects", properties: [{ key: "label", kind: "text" }, { key: "url", kind: "text" }, { key: "icon", kind: "text" }] },
	  { key: "styles", kind: "tags" },
	  { key: "shoutout", kind: "boolean", fallback: true },
	  { key: "markdown_mirror", kind: "boolean", fallback: false, root: true },
	  { key: "preview_images", kind: "boolean", fallback: false, root: true },
	  { key: "feed_limit", kind: "number", fallback: 20, root: true },
	  { key: "robots", kind: "object", root: true, properties: [{ key: "ai", kind: "boolean", fallback: false }, { key: "images", kind: "boolean", fallback: false }, { key: "search", kind: "boolean", fallback: true }, { key: "all", kind: "boolean", fallback: true }] },
	  { key: "atproto_did", kind: "text", root: true },
	  { key: "atproto_pds", kind: "text", root: true },
	  { key: "atproto_lexicon", kind: "text" },
	  { key: "atproto_content", kind: "text" },
	  { key: "atproto_interactions", kind: "tags", root: true },
	  { key: "atproto_hide", kind: "tags", root: true },
	  { key: "atproto_publication", kind: "object", root: true, properties: [{ key: "description", kind: "long" }, { key: "icon", kind: "text" }] },
	  { key: "cloudflare_project", kind: "text", root: true }
	];
	const THEMES = ["blog", "docs", "wiki", "typography", "reset"];
	function labelFor(key) {
	  const words = String(key).replace(/[_-]+/g, " ").trim();
	  return words.charAt(0).toUpperCase() + words.slice(1)
	}

	function kindOf(value, key = "") {
	  if (typeof value === "boolean") return "boolean"
	  if (typeof value === "number") return "number"
	  if (Array.isArray(value)) return value.some(item => item && typeof item === "object") ? "objects" : "list"
	  if (value && typeof value === "object") return "object"
	  if (/date$|^date|_at$/.test(key) || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value))) return "date"
	  if (typeof value === "string" && (value.length > 60 || value.includes("\n"))) return "long"
	  return "text"
	}
	const KIND_ICONS = {
	  text: "text",
	  long: "long",
	  number: "number",
	  date: "date",
	  boolean: "boolean",
	  select: "select",
	  list: "list",
	  tags: "list",
	  object: "object",
	  objects: "objects",
	  theme: "object",
	  color: "color",
	  range: "slider"
	};
	const iconFor = (key, kind) => ["tag", "tags"].includes(key) ? "tag" : KIND_ICONS[kind] ?? "text";
	function isEmpty(value) {
	  if (value === null || value === undefined || value === "") return true
	  if (Array.isArray(value)) return value.length === 0
	  if (typeof value === "object") return Object.keys(value).length === 0
	  return false
	}
	const EMPTY = {
	  text: () => "",
	  long: () => "",
	  date: () => new Date().toISOString().slice(0, 10),
	  boolean: () => true,
	  number: () => 0,
	  list: () => [],
	  tags: () => [],
	  object: () => ({}),
	  objects: () => [],
	  select: () => ""
	};
	function inferScalar(text) {
	  const trimmed = text.trim();
	  if (trimmed === "true") return true
	  if (trimmed === "false") return false
	  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(trimmed)) return Number(trimmed)
	  return text
	}

	var root$9 = from_html(`<button type="button" class="vowel-badge"><!> </button>`);
	var root_1$8 = from_html(`<div class="vowel-row-badges"></div>`);
	var root_2$8 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <input class="vowel-field vowel-row-name" type="text" placeholder="Property name" aria-label="Property name" spellcheck="false"/> <div class="vowel-row-value"><button type="button" class="vowel-button primary">Add</button> <button type="button" class="vowel-button">Cancel</button></div></div> <!>`, 1);
	var root_3$7 = from_html(`<button type="button" class="vowel-button vowel-grey vowel-row-new"><span class="vowel-row-icon"></span><span class="vowel-row-name"> </span></button>`);

	function NewProperty($$anchor, $$props) {
		push($$props, true);

		// "New property" at the end of a form's rows: a button that lines up
		// with the rows' icons and names, then a name in the names' column,
		// its kind's icon beside it as it is known, Add and Cancel where the
		// values start, and the properties Vowel reads under it as badges.
		// `onadd` receives the key, in snake case.
		let suggestions = prop($$props, 'suggestions', 19, () => []),
			taken = prop($$props, 'taken', 19, () => []),
			label = prop($$props, 'label', 3, "New property");

		let adding = state(false);
		let name = state("");
		const keyOf = (text) => text.trim().replace(/\s+/g, "_").toLowerCase();
		const match = user_derived(() => suggestions().find((item) => item.key === keyOf(get$1(name))));
		const icon = user_derived(() => get$1(match) ? iconFor(get$1(match).key, get$1(match).kind) : "text");
		const offered = user_derived(() => suggestions().filter((item) => !taken().includes(item.key) && item.key.includes(keyOf(get$1(name)))));

		function add(key) {
			const chosen = keyOf(key);

			if (!chosen) return;

			set(adding, false);
			set(name, "");

			if (!taken().includes(chosen)) $$props.onadd(chosen);
		}

		function cancel() {
			set(adding, false);
			set(name, "");
		}

		var fragment = comment();
		var node = first_child(fragment);

		{
			var consequent_1 = ($$anchor) => {
				var fragment_1 = root_2$8();
				var div = first_child(fragment_1);
				var span = child(div);

				html(span, () => ICONS[get$1(icon)], true);

				var input = sibling(span, 2);
				attach(input, () => (element) => element.focus());

				var div_1 = sibling(input, 2);
				var button = child(div_1);
				var button_1 = sibling(button, 2);

				var node_1 = sibling(div, 2);

				{
					var consequent = ($$anchor) => {
						var div_2 = root_1$8();

						each(div_2, 21, () => get$1(offered), (item) => item.key, ($$anchor, item) => {
							var button_2 = root$9();
							var node_2 = child(button_2);

							html(node_2, () => ICONS[iconFor(get$1(item).key, get$1(item).kind)]);

							var text_1 = sibling(node_2, 1, true);
							template_effect(($0) => set_text(text_1, $0), [() => labelFor(get$1(item).key)]);
							delegated('click', button_2, () => add(get$1(item).key));
							append($$anchor, button_2);
						});
						append($$anchor, div_2);
					};

					if_block(node_1, ($$render) => {
						if (get$1(offered).length) $$render(consequent);
					});
				}

				template_effect(($0) => button.disabled = $0, [() => !keyOf(get$1(name))]);

				delegated('keydown', input, (event) => {
					if (event.key === "Enter" && !event.isComposing) add(get$1(name));

					if (event.key === "Escape") {
						event.stopPropagation();
						cancel();
					}
				});

				bind_value(input, () => get$1(name), ($$value) => set(name, $$value));
				delegated('click', button, () => add(get$1(name)));
				delegated('click', button_1, cancel);
				append($$anchor, fragment_1);
			};

			var alternate = ($$anchor) => {
				var button_3 = root_3$7();
				var span_1 = child(button_3);

				html(span_1, () => ICONS.plus, true);

				var span_2 = sibling(span_1);
				var text_2 = only_child(span_2, true);
				template_effect(() => set_text(text_2, label()));
				delegated('click', button_3, () => set(adding, true));
				append($$anchor, button_3);
			};

			if_block(node, ($$render) => {
				if (get$1(adding)) $$render(consequent_1); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['keydown', 'click']);

	const valueView = (
		$$anchor,
		current = noop,
		onchange = noop,
		label = noop
	) => {
		const kind = user_derived(() => kindOf(current()));
		var fragment = comment();
		var node = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var fragment_1 = root_1$7();
				var ul = first_child(fragment_1);

				each(ul, 21, current, index, ($$anchor, item, index) => {
					var li = root$8();
					var node_1 = child(li);

					{
						let $0 = user_derived(() => String(get$1(item) ?? ""));
						let $1 = user_derived(label);

						Editable(node_1, {
							get value() {
								return get$1($0);
							},

							get label() {
								return `${get$1($1) ?? ''} ${index + 1}`;
							},
							onchange: (text) => onchange()(current().map((old, position) => position === index ? text : old)),
							onblur: (text) => {
								if (!text.trim()) onchange()(current().filter((_, position) => position !== index));
							}
						});
					}
					append($$anchor, li);
				});

				var button = sibling(ul, 2);

				html(button, () => ICONS.plus, true);

				template_effect(() => {
					set_attribute(button, 'aria-label', `Add to ${label() ?? ''}`);
					set_attribute(button, 'title', `Add to ${label() ?? ''}`);
				});

				delegated('click', button, () => onchange()([...current(), ""]));
				append($$anchor, fragment_1);
			};

			var consequent_2 = ($$anchor) => {
				var fragment_2 = comment();
				var node_2 = first_child(fragment_2);

				{
					var consequent_1 = ($$anchor) => {
						var ul_1 = root_2$7();

						each(ul_1, 21, current, index, ($$anchor, item, index) => {
							var li_1 = root$8();
							var node_3 = child(li_1);

							valueView(node_3, () => get$1(item), () => (next) => onchange()(current().map((old, position) => position === index ? next : old)), () => `${label()} ${index + 1}`);
							append($$anchor, li_1);
						});
						append($$anchor, ul_1);
					};

					var d = user_derived(() => Array.isArray(current()));

					var alternate = ($$anchor) => {
						var dl = root_4$6();

						each(dl, 21, () => Object.entries(current()), ([key, nested]) => key, ($$anchor, $$item) => {
							var $$array = user_derived(() => to_array(get$1($$item), 2));
							let key = () => get$1($$array)[0];
							let nested = () => get$1($$array)[1];
							var fragment_3 = root_3$6();
							var dt = first_child(fragment_3);
							var text_1 = only_child(dt, true);
							var dd = sibling(dt, 2);
							var node_4 = child(dd);

							valueView(node_4, nested, () => (next) => onchange()({ ...current(), [key()]: next }), key);
							template_effect(() => set_text(text_1, key()));
							append($$anchor, fragment_3);
						});
						append($$anchor, dl);
					};

					if_block(node_2, ($$render) => {
						if (get$1(d)) $$render(consequent_1); else $$render(alternate, -1);
					});
				}

				append($$anchor, fragment_2);
			};

			var consequent_3 = ($$anchor) => {
				var input = root_5$5();

				template_effect(() => {
					set_checked(input, current());
					set_attribute(input, 'aria-label', label());
				});

				delegated('change', input, (event) => onchange()(event.currentTarget.checked));
				append($$anchor, input);
			};

			var consequent_4 = ($$anchor) => {
				{
					let $0 = user_derived(() => String(current()));

					Editable($$anchor, {
						get value() {
							return get$1($0);
						},

						get label() {
							return label();
						},
						onchange: (text) => onchange()(text.trim() !== "" && !isNaN(Number(text)) ? Number(text) : text)
					});
				}
			};

			var alternate_1 = ($$anchor) => {
				{
					let $0 = user_derived(() => String(current() ?? ""));
					let $1 = user_derived(() => get$1(kind) === "long");

					Editable($$anchor, {
						get value() {
							return get$1($0);
						},

						get label() {
							return label();
						},

						get multiline() {
							return get$1($1);
						},

						get onchange() {
							return onchange();
						},

						onblur: (text) => {
							const typed = inferScalar(text);

							if (typed !== text) onchange()(typed);
						}
					});
				}
			};

			if_block(node, ($$render) => {
				if (get$1(kind) === "list") $$render(consequent); else if (get$1(kind) === "object" || get$1(kind) === "objects") $$render(consequent_2, 1); else if (get$1(kind) === "boolean") $$render(consequent_3, 2); else if (get$1(kind) === "number") $$render(consequent_4, 3); else $$render(alternate_1, -1);
			});
		}

		append($$anchor, fragment);
	};

	var root$8 = from_html(`<li><!></li>`);
	var root_1$7 = from_html(`<ul></ul> <button type="button" class="vowel-button icon-only vowel-grey vowel-add svelte-14q1s61"></button>`, 1);
	var root_2$7 = from_html(`<ul></ul>`);
	var root_3$6 = from_html(`<dt class="svelte-14q1s61"> </dt> <dd class="svelte-14q1s61"><!></dd>`, 1);
	var root_4$6 = from_html(`<dl class="svelte-14q1s61"></dl>`);
	var root_5$5 = from_html(`<input type="checkbox"/>`);
	var root_6$5 = from_html(`<p class="fm_slogan" itemprop="slogan" data-vowel-client=""><!></p>`);
	var root_7$4 = from_html(`<p class="vowel-grey" data-vowel-client=""> </p>`);
	var root_8$4 = from_html(`<input class="vowel-field" type="date" aria-label="Date"/>`);
	var root_9$4 = from_html(`<time class="fm_date" itemprop="date"><button type="button" class="vowel-inline svelte-14q1s61" title="Change the date"> </button></time>`);
	var root_10$3 = from_html(`<div class="vowel-property svelte-14q1s61" data-vowel-client=""><!> <button type="button" class="vowel-button icon-only vowel-grey remove svelte-14q1s61" aria-label="Remove the date"></button></div>`);
	var root_11$2 = from_html(`<div class="vowel-property svelte-14q1s61" data-vowel-client=""><time itemprop="date"><!></time> <button type="button" class="vowel-button icon-only vowel-grey remove svelte-14q1s61" aria-label="Remove the date"></button></div>`);
	var root_12$2 = from_html(`<img itemprop="image" alt=""/>`);
	var root_13$2 = from_html(`<span class="vowel-grey"> </span>`);
	var root_14$2 = from_html(`<div class="vowel-property svelte-14q1s61" data-vowel-client=""><button type="button" class="vowel-image-button svelte-14q1s61" title="Change the image"><!></button> <button type="button" class="vowel-button icon-only vowel-grey remove svelte-14q1s61" aria-label="Remove the image"></button></div>`);
	var root_15$2 = from_html(`<p class="fm_description" itemprop="description" data-vowel-client=""><!></p>`);
	var root_16$2 = from_html(`<p itemprop="description" data-vowel-client=""><!></p>`);
	var root_17$2 = from_html(`<dd class="vowel-drawn svelte-14q1s61"><!><button type="button" class="vowel-button icon-only vowel-grey"></button></dd>`);
	var root_18$2 = from_html(`<dd class="svelte-14q1s61"><!></dd>`);
	var root_19$1 = from_html(`<dl data-vowel-client=""><dt class="svelte-14q1s61"> <button type="button" class="vowel-button icon-only vowel-grey remove svelte-14q1s61"></button></dt> <!></dl>`);
	var root_20$1 = from_html(`<div class="vowel-new-property vowel-rows svelte-14q1s61" data-vowel-client=""><!> <button type="button" class="vowel-button vowel-grey all svelte-14q1s61"><!>All frontmatter</button></div>`);
	var root_21$1 = from_html(`<!> <!> <!> <!> <!> <!>`, 1);

	const $$css$7 = {
		hash: 'svelte-14q1s61',
		code: '\n  /* Only what editing needs: the elements are the page\'s, styled by its\n     theme. */.vowel-editable {outline:none;border-radius:var(--borderradius-tight, 0.25em);}.vowel-editable:hover {background:color-mix(in oklab, currentColor 6%, transparent);}.vowel-editable:focus {background:color-mix(in oklab, currentColor 6%, transparent);box-shadow:0 0 0 2px color-mix(in oklab, var(--editing, Highlight) 60%, transparent);}.vowel-editable:empty::before {content:attr(data-placeholder);color:color-mix(in oklab, currentColor 40%, transparent);}.vowel-property.svelte-14q1s61 {display:flex;gap:0.25em;align-items:center;}.vowel-inline.svelte-14q1s61,\n  .vowel-image-button.svelte-14q1s61 {padding:0;font:inherit;color:inherit;text-align:inherit;background:none;border:0;border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;&:hover {background:color-mix(in oklab, currentColor 6%, transparent);}}.vowel-image-button.svelte-14q1s61 {display:block;flex:1;min-inline-size:0;& img {display:block;max-inline-size:100%;block-size:auto;}}\n\n  /* A remove button shows on hover, beside what it removes. */.remove.svelte-14q1s61 {padding:0.2em;opacity:0;}.vowel-property.svelte-14q1s61:hover .remove:where(.svelte-14q1s61),\n  dl.svelte-14q1s61:hover>dt:where(.svelte-14q1s61)>.remove:where(.svelte-14q1s61),\n  .remove.svelte-14q1s61:focus-visible {opacity:1;}dt.svelte-14q1s61 {display:flex;gap:0.25em;align-items:center;}\n\n  /* A drawn link or card, with its edit button after it. */.vowel-drawn.svelte-14q1s61 {display:flex;gap:0.25em;align-items:start;&>:not(button) {flex:1;min-inline-size:0;}}\n\n  /* A list\'s "+" follows it on its line, outside it, so the theme\'s\n     separators stay the list\'s own. */dd.svelte-14q1s61:has(>.vowel-add:where(.svelte-14q1s61)) {display:flex;flex-wrap:wrap;gap:0.25em;align-items:baseline;}.vowel-add.svelte-14q1s61 {padding:0.15em;opacity:0;}dl.svelte-14q1s61:hover .vowel-add:where(.svelte-14q1s61),\n  .vowel-add.svelte-14q1s61:focus-visible {opacity:1;}\n\n  /* "All frontmatter" stands where the values start, after "New\n     property", or under the form while one is being added. */.vowel-new-property.svelte-14q1s61 .all:where(.svelte-14q1s61) {grid-column:3;justify-self:start;}'
	};

	function Properties($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$7);

		// The page's metadata, edited where and as the page shows it: the
		// elements the build renders (plugins/html/index.js's makeFrontmatter)
		// with the same tags, classes and itemprops, as <main>'s own children,
		// so the theme styles them as it does on the published page. main.js
		// mounts this twice: `above` before the breadcrumbs (the slogan, as the
		// page has it), `below` before the content (the rest). A key that only
		// instructs the build is in Settings → Page.
		let part = prop($$props, 'part', 3, "below"),
			builtImage = prop($$props, 'builtImage', 3, ""),
			builtLinks = prop($$props, 'builtLinks', 19, () => ({}));

		const value = (key) => key in app.edits.set ? app.edits.set[key] : app.data[key];
		const has = (key) => key in app.data && !app.edits.unset.includes(key) || key in app.edits.set;

		function set$1(key, next) {
			app.edits = {
				set: { ...app.edits.set, [key]: next },
				unset: app.edits.unset.filter((item) => item !== key)
			};
		}

		function unset(key) {
			const { [key]: _, ...rest } = app.edits.set;

			app.edits = {
				set: rest,
				unset: key in app.data ? [...app.edits.unset, key] : app.edits.unset
			};
		}

		// Metadata written in the text (a date line, an image, a description
		// over a rule) stands where its frontmatter key would.
		const natural = (name) => app.natural.find((entry) => entry.natural === name && !entry.deleted);

		function removeNatural(entry) {
			entry.deleted = true;

			if (entry.natural !== "description") return;

			const index = app.natural.indexOf(entry);
			const end = app.natural.slice(index + 1).find((item) => item.natural === "end");

			if (end) end.deleted = true;
		}

		// The author's own keys, and tags and status, as the page lists them.
		const listed = user_derived(() => [
			...Object.keys(app.data).filter((key) => !app.edits.unset.includes(key)),
			...Object.keys(app.edits.set).filter((key) => !(key in app.data))
		].filter((key) => isShown(key) && !["slogan", "date", "image", "description"].includes(key)));

		/** As the page writes a date: "March 4, 2026", in UTC. */
		function longDate(text) {
			const date = new Date(text);

			if (isNaN(date)) return String(text ?? "");

			return date.toLocaleDateString("en-US", {
				year: "numeric",
				month: "long",
				day: "numeric",
				timeZone: "UTC"
			});
		}

		let pickingDate = state(false);

		// A link or a card the build drew for a property (a url, a page's
		// path) is shown as drawn while the value is the one it was drawn
		// from; its edit button shows the text.
		const drawnFrom = { ...app.data };

		let editingLink = state(null);
		const drawn = (key) => builtLinks()[key] && get$1(editingLink) !== key && value(key) === drawnFrom[key] ? builtLinks()[key] : null;

		async function changeImage() {
			const current = String(value("image") ?? "");

			const image = await askImage({
				url: current,
				alt: String(value("image_alt") ?? ""),
				caption: ""
			});

			if (!image) return;

			set$1("image", image.url);

			if (image.alt) set$1("image_alt", image.alt); else if (has("image_alt")) unset("image_alt");

			set(imagePreview, image.preview ?? "", true);
		}

		async function changeNaturalImage(entry) {
			const match = entry.markdown.match(/^!\[([^\]]*)\]\(([^)\s]+)/);
			const image = await askImage({ url: match?.[2] ?? "", alt: match?.[1] ?? "", caption: "" });

			if (!image) return;

			entry.markdown = `![${image.alt}](${image.url})`;
			set(imagePreview, image.preview ?? "", true);
		}

		let imagePreview = state("");

		// A new property: shown on the page when the page shows it, else an
		// option, in Settings → Page.
		function add(key) {
			if (has(key)) return;

			const suggestion = PAGE_PROPERTIES.find((item) => item.key === key);

			set$1(key, suggestion?.default ?? EMPTY[suggestion?.kind ?? "text"]?.() ?? "");

			if (!isOption(key)) return;

			toast(`${labelFor(key)} tells the build what to do with the page, so it is in Settings → Page.`);
			window.dispatchEvent(new CustomEvent("vowel-open-settings", { detail: { tab: "page" } }));
		}

		var fragment_6 = comment();
		var node_5 = first_child(fragment_6);

		key(node_5, () => app.version, ($$anchor) => {
			var fragment_7 = comment();
			var node_6 = first_child(fragment_7);

			{
				var consequent_6 = ($$anchor) => {
					var fragment_8 = comment();
					var node_7 = first_child(fragment_8);

					{
						var consequent_5 = ($$anchor) => {
							var p = root_6$5();
							var node_8 = child(p);

							{
								let $0 = user_derived(() => String(value("slogan") ?? ""));

								Editable(node_8, {
									get value() {
										return get$1($0);
									},
									label: 'Slogan',
									placeholder: 'Slogan',
									onchange: (text) => set$1("slogan", text)
								});
							}
							append($$anchor, p);
						};

						var d_1 = user_derived(() => has("slogan"));

						if_block(node_7, ($$render) => {
							if (get$1(d_1)) $$render(consequent_5);
						});
					}

					append($$anchor, fragment_8);
				};

				var alternate_5 = ($$anchor) => {
					var fragment_9 = root_21$1();
					var node_9 = first_child(fragment_9);

					{
						var consequent_7 = ($$anchor) => {
							var p_1 = root_7$4();
							var text_2 = only_child(p_1);

							template_effect(() => set_text(text_2, `This page's frontmatter isn't valid YAML, so its properties can't be edited: ${app.yamlError ?? ''}. Fix it in the page source (More → Edit page source).`));
							append($$anchor, p_1);
						};

						if_block(node_9, ($$render) => {
							if (app.yamlError) $$render(consequent_7);
						});
					}

					var node_10 = sibling(node_9, 2);

					{
						var consequent_9 = ($$anchor) => {
							var div = root_10$3();
							var node_11 = child(div);

							{
								var consequent_8 = ($$anchor) => {
									var input_1 = root_8$4();
									attach(input_1, () => (element) => element.focus());
									template_effect(($0) => set_value(input_1, $0), [() => String(value("date") ?? "").slice(0, 10)]);

									delegated('change', input_1, (event) => {
										if (event.currentTarget.value) set$1("date", event.currentTarget.value);
									});

									event('blur', input_1, () => set(pickingDate, false));
									append($$anchor, input_1);
								};

								var alternate_2 = ($$anchor) => {
									var time = root_9$4();
									var button_1 = child(time);
									var text_3 = only_child(button_1, true);

									template_effect(
										($0, $1) => {
											set_attribute(time, 'datetime', $0);
											set_text(text_3, $1);
										},
										[
											() => String(value("date") ?? ""),
											() => longDate(value("date"))
										]
									);

									delegated('click', button_1, () => set(pickingDate, true));
									append($$anchor, time);
								};

								if_block(node_11, ($$render) => {
									if (get$1(pickingDate)) $$render(consequent_8); else $$render(alternate_2, -1);
								});
							}

							var button_2 = sibling(node_11, 2);

							html(button_2, () => ICONS.close, true);
							delegated('click', button_2, () => unset("date"));
							append($$anchor, div);
						};

						var d_2 = user_derived(() => has("date"));

						var consequent_10 = ($$anchor) => {
							const entry = user_derived(() => natural("date"));
							var div_1 = root_11$2();
							var time_1 = child(div_1);
							var node_12 = child(time_1);

							Editable(node_12, {
								get value() {
									return get$1(entry).markdown;
								},
								label: 'Date, in the text',
								onchange: (text) => get$1(entry).markdown = text
							});

							var button_3 = sibling(time_1, 2);

							html(button_3, () => ICONS.close, true);
							delegated('click', button_3, () => removeNatural(get$1(entry)));
							append($$anchor, div_1);
						};

						var d_3 = user_derived(() => natural("date"));

						if_block(node_10, ($$render) => {
							if (get$1(d_2)) $$render(consequent_9); else if (get$1(d_3)) $$render(consequent_10, 1);
						});
					}

					var node_13 = sibling(node_10, 2);

					{
						var consequent_13 = ($$anchor) => {
							const entry = user_derived(() => has("image") ? null : natural("image"));
							var div_2 = root_14$2();
							var button_4 = child(div_2);
							var node_14 = child(button_4);

							{
								var consequent_11 = ($$anchor) => {
									var img = root_12$2();

									template_effect(() => {
										set_class(img, 1, clsx(get$1(entry) ? "" : "fm_image"));
										set_attribute(img, 'src', get$1(imagePreview));
									});

									append($$anchor, img);
								};

								var consequent_12 = ($$anchor) => {
									var fragment_10 = comment();
									var node_15 = first_child(fragment_10);

									html(node_15, builtImage);
									append($$anchor, fragment_10);
								};

								var alternate_3 = ($$anchor) => {
									var span = root_13$2();
									var text_4 = only_child(span, true);

									template_effect(($0) => set_text(text_4, $0), [() => get$1(entry) ? get$1(entry).markdown : value("image")]);
									append($$anchor, span);
								};

								if_block(node_14, ($$render) => {
									if (get$1(imagePreview)) $$render(consequent_11); else if (builtImage()) $$render(consequent_12, 1); else $$render(alternate_3, -1);
								});
							}

							var button_5 = sibling(button_4, 2);

							html(button_5, () => ICONS.close, true);
							delegated('click', button_4, () => get$1(entry) ? changeNaturalImage(get$1(entry)) : changeImage());

							delegated('click', button_5, () => {
								if (get$1(entry)) removeNatural(get$1(entry)); else {
									unset("image");

									if (has("image_alt")) unset("image_alt");
								}
							});

							append($$anchor, div_2);
						};

						var d_4 = user_derived(() => has("image") || natural("image"));

						if_block(node_13, ($$render) => {
							if (get$1(d_4)) $$render(consequent_13);
						});
					}

					var node_16 = sibling(node_13, 2);

					{
						var consequent_14 = ($$anchor) => {
							var p_2 = root_15$2();
							var node_17 = child(p_2);

							{
								let $0 = user_derived(() => String(value("description") ?? ""));

								Editable(node_17, {
									get value() {
										return get$1($0);
									},
									label: 'Description',
									placeholder: 'Description',
									multiline: true,
									onchange: (text) => set$1("description", text)
								});
							}
							append($$anchor, p_2);
						};

						var d_5 = user_derived(() => has("description"));

						var consequent_15 = ($$anchor) => {
							const entry = user_derived(() => natural("description"));
							var p_3 = root_16$2();
							var node_18 = child(p_3);

							Editable(node_18, {
								get value() {
									return get$1(entry).markdown;
								},
								label: 'Description, in the text',
								placeholder: 'Description',
								multiline: true,
								onchange: (text) => get$1(entry).markdown = text
							});
							append($$anchor, p_3);
						};

						var d_6 = user_derived(() => natural("description"));

						if_block(node_16, ($$render) => {
							if (get$1(d_5)) $$render(consequent_14); else if (get$1(d_6)) $$render(consequent_15, 1);
						});
					}

					var node_19 = sibling(node_16, 2);

					each(node_19, 16, () => get$1(listed), (key) => key, ($$anchor, key) => {
						var dl_1 = root_19$1();
						var dt_1 = child(dl_1);
						var text_5 = child(dt_1);
						var button_6 = sibling(text_5);

						html(button_6, () => ICONS.close, true);

						var node_20 = sibling(dt_1, 2);

						{
							var consequent_16 = ($$anchor) => {
								var dd_1 = root_17$2();
								var node_21 = child(dd_1);

								html(node_21, () => drawn(key));

								var button_7 = sibling(node_21);

								html(button_7, () => ICONS.edit, true);

								template_effect(() => {
									set_attribute(button_7, 'aria-label', `Edit ${key ?? ''}`);
									set_attribute(button_7, 'title', `Edit ${key ?? ''}`);
								});

								delegated('click', button_7, () => set(editingLink, key, true));
								append($$anchor, dd_1);
							};

							var d_7 = user_derived(() => drawn(key));

							var alternate_4 = ($$anchor) => {
								var dd_2 = root_18$2();
								var node_22 = child(dd_2);

								{
									let $0 = user_derived(() => key === "tags" && !Array.isArray(value(key)) ? [value(key)].filter(Boolean) : value(key));

									valueView(node_22, () => get$1($0), () => (next) => set$1(key, next), () => key);
								}
								append($$anchor, dd_2);
							};

							if_block(node_20, ($$render) => {
								if (get$1(d_7)) $$render(consequent_16); else $$render(alternate_4, -1);
							});
						}

						template_effect(() => {
							set_class(dl_1, 1, `fm_${key ?? ''}`, 'svelte-14q1s61');
							set_text(text_5, key);
							set_attribute(button_6, 'aria-label', `Remove ${key ?? ''}`);
						});

						delegated('click', button_6, () => unset(key));
						append($$anchor, dl_1);
					});

					var node_23 = sibling(node_19, 2);

					{
						var consequent_17 = ($$anchor) => {
							var div_3 = root_20$1();
							var node_24 = child(div_3);

							{
								let $0 = user_derived(() => [...Object.keys(app.data), ...Object.keys(app.edits.set)].filter(has));

								NewProperty(node_24, {
									get suggestions() {
										return PAGE_PROPERTIES;
									},

									get taken() {
										return get$1($0);
									},
									onadd: add
								});
							}

							var button_8 = sibling(node_24, 2);
							var node_25 = child(button_8);

							html(node_25, () => ICONS.gear);
							delegated('click', button_8, () => window.dispatchEvent(new CustomEvent("vowel-open-settings", { detail: { tab: "page" } })));
							append($$anchor, div_3);
						};

						if_block(node_23, ($$render) => {
							if (!app.yamlError) $$render(consequent_17);
						});
					}

					append($$anchor, fragment_9);
				};

				if_block(node_6, ($$render) => {
					if (part() === "above") $$render(consequent_6); else $$render(alternate_5, -1);
				});
			}

			append($$anchor, fragment_7);
		});

		append($$anchor, fragment_6);
		pop();
	}

	delegate(['click', 'change']);

	async function publishSite() {
	  const status = await command("publish-status").catch(error => {
	    toast(error.message, "error");
	    return null
	  });
	  if (!status) return
	  const unsaved = app.status === "dirty";
	  await ask({ kind: "publish", status, unsaved, save: unsaved ? () => save() : null });
	}

	var root$7 = from_html(`<span class="path vowel-grey svelte-pawomc" title="The page's file"> </span>`);
	var root_1$6 = from_html(`<dt class="svelte-pawomc"><kbd class="svelte-pawomc"> </kbd></dt> <dd class="svelte-pawomc"> </dd>`, 1);
	var root_2$6 = from_html(`<div class="vowel-group"><button type="button" class="vowel-button icon-only" title="New page" aria-label="New page"></button> <button type="button" class="vowel-button icon-only" title="New folder" aria-label="New folder"></button> <button type="button" class="vowel-button icon-only" aria-label="Edit code"></button> <button type="button" class="vowel-button icon-only danger" aria-label="Delete page"></button> <button type="button" class="vowel-button icon-only svelte-pawomc" title="Keyboard shortcuts" aria-label="Keyboard shortcuts" commandfor="vowel-shortcuts" command="toggle-popover"></button> <div id="vowel-shortcuts" class="help vowel-surface svelte-pawomc" popover="auto" role="dialog" aria-label="Keyboard shortcuts"><dl class="svelte-pawomc"></dl></div></div>`);
	var root_3$5 = from_html(`<div class="vowel-group site svelte-pawomc"><button type="button" class="vowel-button icon-only outlined svelte-pawomc" title="Settings" aria-label="Settings"></button> <button type="button" class="vowel-button primary svelte-pawomc">Publish</button></div>`);
	var root_4$5 = from_html(`<span class="info svelte-pawomc"><!> <span role="status"><span class="dot svelte-pawomc" aria-hidden="true"></span> </span></span> <div class="vowel-page-menu" role="group" aria-label="Page"><!> <!></div>`, 1);

	const $$css$6 = {
		hash: 'svelte-pawomc',
		code: '\n  /* The site\'s two buttons are one height: the icon\'s box is the text\'s\n     line. */.site.svelte-pawomc {gap:0.375em;& .vowel-button:where(.svelte-pawomc) {block-size:2.25em;}& .icon-only:where(.svelte-pawomc) {inline-size:2.25em;justify-content:center;}\n\n    /* Publish is the bar\'s one primary action, in a tint of the link\n       color rather than filled with it (per Sam, Dec 10). */& .primary:where(.svelte-pawomc) {padding-inline:0.9em;font-weight:600;color:var(--color-link-body, LinkText);background:color-mix(in oklab, var(--color-link-body, LinkText) 14%, transparent);&:hover {background:color-mix(in oklab, var(--color-link-body, LinkText) 22%, transparent);}}}.info.svelte-pawomc {display:inline-flex;align-items:center;min-inline-size:0;}.status.svelte-pawomc {display:inline-flex;gap:0.5em;align-items:center;padding:0.35em 0.6em;white-space:nowrap;}.path.svelte-pawomc {max-inline-size:16em;padding-inline-start:0.5em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}.dot.svelte-pawomc {inline-size:0.45em;block-size:0.45em;border-radius:50%;background:color-mix(in oklab, currentColor 40%, transparent);}\n\n  /* The status\'s dot is its one color: how the save went. */.good.svelte-pawomc .dot:where(.svelte-pawomc) {background:#4dab9a;}.busy.svelte-pawomc .dot:where(.svelte-pawomc) {background:#dfab01;}.bad.svelte-pawomc {color:var(--color-icon-alert-danger, #c4554d);}.bad.svelte-pawomc .dot:where(.svelte-pawomc) {background:currentColor;}\n\n  /* Above its button, at the bar\'s end. */[aria-label="Keyboard shortcuts"][aria-expanded].svelte-pawomc {anchor-name:--vowel-shortcuts;}.help.svelte-pawomc {position-anchor:--vowel-shortcuts;position-area:block-start span-inline-start;inset:auto;margin:0 0 0.5em;padding:0.75em 1em;white-space:nowrap;}dl.svelte-pawomc {display:grid;grid-template-columns:auto auto;gap:0.25em 1em;margin:0;}\n\n  /* The theme trims a dt\'s and a dd\'s text box; a list of keys wants\n     its lines\' full height. */dt.svelte-pawomc,\n  dd.svelte-pawomc {margin:0;text-box:normal;line-height:1.6;}kbd.svelte-pawomc {font:inherit;color:color-mix(in oklab, currentColor 55%, transparent);}'
	};

	function PageMenu($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$6);

		// The menubar's second half (main.js): a new page or folder beside
		// this page, its source, deleting it, the keyboard shortcuts, the
		// page's file and whether it is saved, then the site's settings and
		// publishing it.
		let help = state(false);

		const keep = (event) => event.preventDefault();

		const STATUS = {
			saved: "Saved",
			dirty: "Edited",
			saving: "Saving…",
			error: "Not saved",
			conflict: "Conflict",
			offline: "Offline"
		};

		const status = user_derived(() => app.generated
			? "Generated page"
			: app.missing ? "File not found" : STATUS[app.status] ?? app.status);

		const tone = user_derived(() => app.status === "error" || app.status === "conflict" || app.status === "offline" ? "bad" : app.status === "saved" ? "good" : "busy");

		const title = user_derived(() => app.generated
			? "Vowel makes this page itself (a folder's index, a tag page): it has no file to edit."
			: app.missing
				? "This page's file isn't where the build found it."
				: app.status === "error" || app.status === "offline"
					? app.message || "The preview server isn't reachable."
					: app.savedAt
						? `Last saved ${new Date(app.savedAt).toLocaleTimeString()}`
						: app.path ?? "");

		function onkeydown(event) {
			if ((event.metaKey || event.ctrlKey) && event.key === "s") {
				event.preventDefault();
				app.paused = false;
				save();
			}
		}

		const SHORTCUTS = [
			["⌘S", "Save now"],
			["⌘B", "Bold"],
			["⌘I", "Italic"],
			["⌘⇧X", "Strikethrough"],
			["⌘E", "Code"],
			["⌘⇧H", "Highlight"],
			["⌘K", "Link"],
			["⌘/", "Block menu"],
			["⌥⇧↑", "Move block up"],
			["⌥⇧↓", "Move block down"],
			["Tab", "Indent list item"],
			["⇧Tab", "Unindent list item"]
		];

		var fragment = root_4$5();

		event('keydown', $window, onkeydown);

		var span = first_child(fragment);
		var node = child(span);

		{
			var consequent = ($$anchor) => {
				var span_1 = root$7();
				var text = only_child(span_1, true);

				template_effect(() => set_text(text, app.path));
				append($$anchor, span_1);
			};

			if_block(node, ($$render) => {
				if (app.path) $$render(consequent);
			});
		}

		var span_2 = sibling(node, 2);
		var text_1 = sibling(child(span_2), 1, true);

		var div = sibling(span, 2);
		var node_1 = child(div);

		{
			var consequent_1 = ($$anchor) => {
				var div_1 = root_2$6();
				var button = child(div_1);

				html(button, () => ICONS.filePlus, true);

				var button_1 = sibling(button, 2);

				html(button_1, () => ICONS.folderPlus, true);

				var button_2 = sibling(button_1, 2);

				html(button_2, () => ICONS.code, true);

				var button_3 = sibling(button_2, 2);

				html(button_3, () => ICONS.trash, true);

				var button_4 = sibling(button_3, 2);

				html(button_4, () => ICONS.help, true);

				var div_2 = sibling(button_4, 2);
				var dl = child(div_2);

				each(dl, 21, () => SHORTCUTS, index, ($$anchor, $$item) => {
					var $$array = user_derived(() => to_array(get$1($$item), 2));
					let keys = () => get$1($$array)[0];
					let action = () => get$1($$array)[1];
					var fragment_1 = root_1$6();
					var dt = first_child(fragment_1);
					var kbd = child(dt);
					var text_2 = only_child(kbd, true);

					var dd = sibling(dt, 2);
					var text_3 = only_child(dd, true);

					template_effect(() => {
						set_text(text_2, keys());
						set_text(text_3, action());
					});

					append($$anchor, fragment_1);
				});

				template_effect(() => {
					set_attribute(button_2, 'title', app.path ? "Edit code" : "Edit code: this page has no file");
					set_attribute(button_2, 'aria-disabled', !app.path);
					set_attribute(button_3, 'title', app.path ? "Delete page" : "Delete page: this page has no file");
					set_attribute(button_3, 'aria-disabled', !app.path);
					set_attribute(button_4, 'aria-expanded', get$1(help));
				});

				delegated('click', button, () => newPage({ kind: "page" }));
				delegated('click', button_1, () => newPage({ kind: "folder" }));
				delegated('click', button_2, () => app.path && editSource());
				delegated('click', button_3, () => app.path && deletePage());
				delegated('mousedown', button_4, keep);
				event('toggle', div_2, (event) => set(help, event.newState === "open"));
				append($$anchor, div_1);
			};

			if_block(node_1, ($$render) => {
				if (app.mode !== "read") $$render(consequent_1);
			});
		}

		var node_2 = sibling(node_1, 2);

		{
			var consequent_2 = ($$anchor) => {
				var div_3 = root_3$5();
				var button_5 = child(div_3);

				html(button_5, () => ICONS.gear, true);

				var button_6 = sibling(button_5, 2);

				delegated('click', button_5, function (...$$args) {
					$$props.onsettings?.apply(this, $$args);
				});

				delegated('click', button_6, function (...$$args) {
					publishSite?.apply(this, $$args);
				});

				append($$anchor, div_3);
			};

			if_block(node_2, ($$render) => {
				if (app.mode !== "read") $$render(consequent_2);
			});
		}

		template_effect(() => {
			set_class(span_2, 1, `status ${get$1(tone) ?? ''}`, 'svelte-pawomc');
			set_attribute(span_2, 'title', get$1(title));
			set_text(text_1, get$1(status));
		});

		append($$anchor, fragment);
		pop();
	}

	delegate(['click', 'mousedown']);

	var root$6 = from_html(`<label class="vowel-mode svelte-19kqa8f"><span aria-hidden="true"></span> <input type="checkbox" role="switch" switch="" aria-label="Edit" class="svelte-19kqa8f"/> <span aria-hidden="true"></span></label>`);

	const $$css$5 = {
		hash: 'svelte-19kqa8f',
		code: '.vowel-mode.svelte-19kqa8f {display:inline-flex;align-items:center;gap:0.5em;padding-inline:0.5em;cursor:pointer;user-select:none;}\n\n  /* The mode it is in is the icon in full color. */.icon.svelte-19kqa8f {display:inline-flex;opacity:0.45;transition:opacity 0.15s;&.on {opacity:1;}}\n\n  /* A track and a thumb, drawn the same in every browser. */input.svelte-19kqa8f {appearance:none;position:relative;flex:none;inline-size:2.25em;block-size:1.25em;margin:0;border-radius:1em;background:color-mix(in oklab, currentColor 22%, transparent);cursor:pointer;transition:background-color 0.15s;&::before {content:"";position:absolute;inset-block:0.125em;inset-inline-start:0.125em;aspect-ratio:1;border-radius:50%;background:var(--color-background-menu, Canvas);box-shadow:0 1px 2px rgb(0 0 0 / 0.25);transition:translate 0.15s;}\n\n    /* On, a soft tint of the link color (per Sam, Dec 10). */&:checked {background:color-mix(in oklab, var(--color-link-body, AccentColor) 45%, transparent);}&:checked::before {translate:1em 0;}&:focus-visible {outline:2px solid var(--color-link-body, Highlight);outline-offset:2px;}}[dir=rtl] input.svelte-19kqa8f:checked::before {translate:-1em 0;}'
	};

	function ModeToggle($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$5);

		// The menubar's last item (main.js): a switch between reading and
		// editing, between a reader's icon and a pencil's. A checkbox with the switch role, which is how a toggle is
		// made accessibly today, and the `switch` attribute, which makes it a
		// native switch where the browser has one.
		const editing = user_derived(() => app.mode === "edit");

		var label = root$6();
		var span = child(label);
		let classes;

		html(span, () => ICONS.read, true);

		var input = sibling(span, 2);

		var span_1 = sibling(input, 2);
		let classes_1;

		html(span_1, () => ICONS.editMode, true);

		template_effect(() => {
			set_attribute(label, 'title', get$1(editing)
				? "Editing: turn off to read"
				: "Reading: turn on to edit");

			classes = set_class(span, 1, 'icon svelte-19kqa8f', null, classes, { on: !get$1(editing) });
			set_checked(input, get$1(editing));
			classes_1 = set_class(span_1, 1, 'icon svelte-19kqa8f', null, classes_1, { on: get$1(editing) });
		});

		delegated('change', input, (event) => setMode(event.currentTarget.checked ? "edit" : "read"));
		append($$anchor, label);
		pop();
	}

	delegate(['change']);

	var root$5 = from_html(`<span class="vowel-grey"></span> <input class="vowel-field svelte-hnm5fr" type="text" placeholder="Link" aria-label="Link" spellcheck="false"/> <!>`, 1);
	var root_1$5 = from_html(`<option></option>`);
	var root_2$5 = from_html(`<span class="vowel-grey"></span> <input class="vowel-field svelte-hnm5fr" type="text" placeholder="Label, or a source: ./notes.md|p. 213" aria-label="Footnote" title="A label, whose text is at the end of the page, or a source to cite (a page's file or a url), with a comment after a |" list="vowel-footnote-labels" spellcheck="false"/> <datalist id="vowel-footnote-labels"></datalist>`, 1);
	var root_3$4 = from_html(`<button type="button" class="vowel-button icon-only danger svelte-hnm5fr" aria-label="Remove" title="Remove"></button>`);
	var root_4$4 = from_html(`<form class="vowel-input-bar vowel-surface svelte-hnm5fr" data-vowel-client=""><!> <!> <button type="button" class="vowel-button icon-only svelte-hnm5fr" aria-label="Cancel" title="Cancel"></button> <button type="submit" class="vowel-button icon-only primary svelte-hnm5fr" aria-label="Apply" title="Apply"></button></form>`);
	var root_5$4 = from_html(`<li><code class="svelte-hnm5fr"> </code></li>`);
	var root_6$4 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr">This page changed on disk</h2> <p class="svelte-hnm5fr"> </p> <ul class="conflicts svelte-hnm5fr"></ul> <p class="hint svelte-hnm5fr">Keep yours to write your version of those blocks over theirs (everything else they changed stays). Use theirs to drop your unsaved edits and load the file as it is now.</p> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Decide later</button> <button type="button" class="svelte-hnm5fr">Use theirs</button> <button type="button" class="primary svelte-hnm5fr">Keep yours</button></div>`, 1);
	var root_7$3 = from_html(`<button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary danger svelte-hnm5fr"> </button>`, 1);
	var root_8$3 = from_html(`<button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr"> </button>`, 1);
	var root_9$3 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr"> </h2> <p class="svelte-hnm5fr"> </p> <div class="actions svelte-hnm5fr"><!></div>`, 1);
	var root_10$2 = from_html(`<p class="svelte-hnm5fr">To the project <code> </code>, at <code> </code>.</p>`);
	var root_11$1 = from_html(`<label class="svelte-hnm5fr">Project<input type="text" spellcheck="false" autocomplete="off" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">A new project is made if there is none by that name. Set <code>cloudflare_project</code> in settings.md to keep it.</p>`, 1);
	var root_12$1 = from_html(`<p class="hint svelte-hnm5fr"> </p>`);
	var root_13$1 = from_html(`<label class="svelte-hnm5fr">API token<input type="password" autocomplete="off" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">Make one at <a target="_blank" rel="noopener noreferrer">Cloudflare's API tokens</a> with the permission Cloudflare Pages: Edit. It's saved on this computer, outside the project.</p>`, 1);
	var root_14$1 = from_html(`<label class="svelte-hnm5fr">App password<input type="password" autocomplete="off" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">Make one in <a target="_blank" rel="noopener noreferrer">Bluesky's app passwords</a>. It's saved on this computer, outside the project.</p>`, 1);
	var root_15$1 = from_html(`<dt class="svelte-hnm5fr">AT Protocol</dt> <dd class="svelte-hnm5fr"><p class="svelte-hnm5fr">Records for its pages, as <code> </code>.</p> <!></dd>`, 1);
	var root_16$1 = from_html(`<li> </li>`);
	var root_17$1 = from_html(`<ol class="log svelte-hnm5fr" role="log" aria-label="Progress"></ol>`);
	var root_18$1 = from_html(`<p class="error svelte-hnm5fr" role="alert"> </p>`);
	var root_19 = from_html(`<p role="status" class="svelte-hnm5fr">Published to <a target="_blank" rel="noopener noreferrer"> </a>.</p>`);
	var root_20 = from_html(`<button type="submit" class="primary svelte-hnm5fr">Done</button>`);
	var root_21 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr"> </h2> <p class="svelte-hnm5fr"> </p> <dl class="publish svelte-hnm5fr"><dt class="svelte-hnm5fr">Cloudflare Pages</dt> <dd class="svelte-hnm5fr"><!> <!></dd> <!></dl> <!> <!> <!> <div class="actions svelte-hnm5fr"><!></div>`, 1);
	var root_22 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr"> </h2> <label class="svelte-hnm5fr"> <input type="text" class="svelte-hnm5fr"/></label> <!> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr"> </button></div>`, 1);
	var root_23 = from_html(`<button type="button" class="svelte-hnm5fr"><span> </span><span class="hint svelte-hnm5fr"> </span></button>`);
	var root_24 = from_html(`<button type="button" class="create svelte-hnm5fr"><span class="vowel-icon" aria-hidden="true"></span><span> </span></button>`);
	var root_25 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr">Page preview</h2> <label class="svelte-hnm5fr">Page<input type="text" placeholder="A page's title" class="svelte-hnm5fr"/></label> <div class="choices svelte-hnm5fr" role="group" aria-label="Pages"><!> <!></div> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button></div>`, 1);
	var root_26 = from_html(`<label class="svelte-hnm5fr"><input type="radio" name="vowel-view" class="svelte-hnm5fr"/> </label>`);
	var root_27 = from_html(`<label class="svelte-hnm5fr">Column<input type="text" placeholder="stage" spellcheck="false" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">A column for each value of this property. Dragging a card to another column changes its page's property.</p> <label class="svelte-hnm5fr">Columns<input type="text" placeholder="idea, draft, done" spellcheck="false" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">The columns always shown, in this order, after the pages with no value. A value not listed adds a column after them.</p> <label class="svelte-hnm5fr">Position<input type="text" placeholder="None yet" spellcheck="false" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">The property each page's place in its column is kept in. Dragging a card up or down renumbers its column.</p>`, 1);
	var root_28 = from_html(`<option> </option>`);
	var root_29 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr">Page list</h2> <label class="svelte-hnm5fr">Pages<input type="text" placeholder="./*" class="svelte-hnm5fr"/></label> <p class="hint svelte-hnm5fr">./* is this page's folder, ./notes/* a folder in it, ./notes/** everything below it, and /blog/* a folder by its url.</p> <div class="segmented svelte-hnm5fr" role="radiogroup" aria-label="View"></div> <!> <label class="svelte-hnm5fr"> <input type="text" placeholder="title, date, description, image" class="svelte-hnm5fr"/></label> <div class="row svelte-hnm5fr"><label class="svelte-hnm5fr">Order<select class="svelte-hnm5fr"></select></label> <label class="svelte-hnm5fr">At most<input type="number" min="1" placeholder="All" class="svelte-hnm5fr"/></label> <label class="svelte-hnm5fr">Tagged<input type="text" placeholder="Any tag" class="svelte-hnm5fr"/></label></div> <label class="check svelte-hnm5fr"><input type="checkbox" class="svelte-hnm5fr"/>Reverse the order (newest first)</label> <label class="check svelte-hnm5fr"><input type="checkbox" class="svelte-hnm5fr"/>Show each page's content</label> <p class="hint code-line svelte-hnm5fr"> </p> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr">Apply</button></div>`, 1);
	var root_30 = from_html(`<label class="check svelte-hnm5fr"><input type="radio" name="vowel-position" class="svelte-hnm5fr"/><code> </code></label>`);
	var root_31 = from_html(`<input type="text" placeholder="rank" aria-label="The new property's name" spellcheck="false" class="svelte-hnm5fr"/>`);
	var root_32 = from_html(`<p class="hint svelte-hnm5fr"><code> </code> is Vowel's own property: choose another name.</p>`);
	var root_33 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr">Change the cards' order</h2> <p class="svelte-hnm5fr"> </p> <p class="svelte-hnm5fr">The list remembers the property you choose, and sorts by it from now on.</p> <fieldset class="positions svelte-hnm5fr"><legend class="svelte-hnm5fr">The property to keep the order in</legend> <!> <label class="check svelte-hnm5fr"><input type="radio" name="vowel-position" class="svelte-hnm5fr"/>A new property</label> <!></fieldset> <!> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr">Change the order</button></div>`, 1);
	var root_34 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr"> </h2> <textarea class="code svelte-hnm5fr" spellcheck="false"></textarea> <p class="hint svelte-hnm5fr">Markdown as Vowel reads it. ⌘↩ to apply.</p> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr">Apply</button></div>`, 1);
	var root_35 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr">Image</h2> <label class="upload svelte-hnm5fr"><span> </span> <input type="file" accept="image/*" class="svelte-hnm5fr"/></label> <label class="svelte-hnm5fr">Or a path or url<input type="text" placeholder="photo.jpg, /images/photo.jpg, https://…" class="svelte-hnm5fr"/></label> <label class="svelte-hnm5fr">Alt text<input type="text" placeholder="What the image shows, for someone who can't see it" class="svelte-hnm5fr"/></label> <label class="svelte-hnm5fr">Caption<input type="text" placeholder="Optional" class="svelte-hnm5fr"/></label> <div class="actions svelte-hnm5fr"><button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr"> </button></div>`, 1);
	var root_36 = from_html(`<p class="error svelte-hnm5fr"> </p>`);
	var root_37 = from_html(`<button type="button" class="svelte-hnm5fr">Restore it</button>`);
	var root_38 = from_html(`<h2 id="vowel-dialog-title" class="svelte-hnm5fr"> </h2> <div class="segmented svelte-hnm5fr" role="radiogroup" aria-label="Kind"><label class="svelte-hnm5fr"><input type="radio" name="vowel-page-kind" class="svelte-hnm5fr"/>Page</label> <label class="svelte-hnm5fr"><input type="radio" name="vowel-page-kind" class="svelte-hnm5fr"/>Folder</label></div> <label class="svelte-hnm5fr">Title<input type="text" placeholder="Untitled" class="svelte-hnm5fr"/></label> <label class="svelte-hnm5fr">Location <select class="svelte-hnm5fr"></select></label> <p class="hint svelte-hnm5fr"> </p> <!> <div class="actions svelte-hnm5fr"><!> <button type="button" class="svelte-hnm5fr">Cancel</button> <button type="submit" class="primary svelte-hnm5fr">Create</button></div>`, 1);
	var root_39 = from_html(`<dialog data-vowel-client="" closedby="any" aria-labelledby="vowel-dialog-title" tabindex="-1"><form class="panel svelte-hnm5fr"><!></form></dialog>`);
	var root_40 = from_html(`<button type="button" class="svelte-hnm5fr"> </button>`);
	var root_41 = from_html(`<span> </span> <!> <button type="button" class="dismiss svelte-hnm5fr" aria-label="Dismiss" title="Dismiss"></button>`, 1);
	var root_42 = from_html(`<!> <div data-vowel-client="" popover="manual" role="region" aria-label="Notifications"><!></div>`, 1);

	const $$css$4 = {
		hash: 'svelte-hnm5fr',
		code: '.choices.svelte-hnm5fr {display:grid;max-block-size:18em;overflow-y:auto;& button:where(.svelte-hnm5fr) {display:flex;gap:0.5em;align-items:baseline;justify-content:space-between;padding:0.35em 0.5em;font:inherit;color:inherit;text-align:start;background:none;border:0;border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;&:hover,\n      &:focus-visible {background:color-mix(in oklab, currentColor 8%, transparent);}}& .create:where(.svelte-hnm5fr) {justify-content:flex-start;align-items:center;}}\n\n  /* A modal is the page\'s <dialog>, in the top layer, a little above\n     the middle. Scrolling in it or over its backdrop doesn\'t scroll the\n     page behind. */.vowel-modal.svelte-hnm5fr {inline-size:min(28em, 92vw);max-block-size:76vh;\n    /* All four: a theme\'s reset may set a dialog\'s margin to 0. */margin:12vh auto auto;\n    /* The surface is the menubar\'s (.vowel-surface, chrome.js). */padding:0;overscroll-behavior:contain;\n\n    /* Focused itself when it opens, which draws nothing. */&:focus {outline:none;}&.wide {inline-size:min(52em, 94vw);}&::backdrop {overflow:hidden;overscroll-behavior:contain;background:rgb(15 15 15 / 0.45);}}.vowel-input-bar.svelte-hnm5fr {position:fixed;inset-inline-end:0.75em;z-index:2000;display:flex;gap:1ch;align-items:center;box-sizing:border-box;inline-size:min(34em, 100vw - 1.5em);padding:0.5em 1ch;& .vowel-field:where(.svelte-hnm5fr) {flex:1;min-inline-size:0;}}.panel.svelte-hnm5fr {display:grid;gap:0.75em;padding:1.25em;}h2.svelte-hnm5fr {margin:0;font:inherit;font-weight:600;}p.svelte-hnm5fr {margin:0;}.hint.svelte-hnm5fr {color:color-mix(in oklab, currentColor 60%, transparent);}.error.svelte-hnm5fr {padding:0.5em 0.6em;color:var(--color-icon-alert-danger, #c4554d);background:color-mix(in oklab, var(--color-icon-alert-danger, #c4554d) 12%, transparent);border-radius:var(--borderradius-tight, 0.25em);}label.svelte-hnm5fr {display:grid;gap:0.25em;color:color-mix(in oklab, currentColor 65%, transparent);}input[type="text"].svelte-hnm5fr,\n  input[type="password"].svelte-hnm5fr,\n  input[type="number"].svelte-hnm5fr,\n  select.svelte-hnm5fr,\n  textarea.svelte-hnm5fr {box-sizing:border-box;inline-size:100%;padding:0.45em 0.6em;font:inherit;color:var(--color-text-body, CanvasText);background:color-mix(in oklab, currentColor 4%, transparent);border:1px solid color-mix(in oklab, currentColor 16%, transparent);border-radius:var(--borderradius-tight, 0.25em);}input.svelte-hnm5fr:focus-visible,\n  select.svelte-hnm5fr:focus-visible,\n  textarea.svelte-hnm5fr:focus-visible {outline:2px solid var(--editing, Highlight);outline-offset:-1px;border-color:transparent;}.row.svelte-hnm5fr {display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:0.5em;}label.check.svelte-hnm5fr {display:flex;gap:0.5em;align-items:center;color:var(--color-text-body, CanvasText);}.code-line.svelte-hnm5fr {padding:0.45em 0.6em;font:inherit;font-family:var(--fontfamily-monospace, ui-monospace, monospace);background:color-mix(in oklab, currentColor 5%, transparent);border-radius:var(--borderradius-tight, 0.25em);overflow-wrap:anywhere;}.code.svelte-hnm5fr {min-block-size:50vh;font:inherit;font-family:var(--fontfamily-monospace, ui-monospace, monospace);resize:vertical;tab-size:2;}.upload.svelte-hnm5fr {display:block;padding:1.1em;text-align:center;color:color-mix(in oklab, currentColor 70%, transparent);border:1px dashed color-mix(in oklab, currentColor 25%, transparent);border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;}.upload.svelte-hnm5fr:hover {background:color-mix(in oklab, currentColor 3%, transparent);}\n\n  /* The file input is the label\'s, out of sight; the label shows its\n     focus. */.upload.svelte-hnm5fr input:where(.svelte-hnm5fr) {position:absolute;opacity:0;inline-size:1px;}.upload.svelte-hnm5fr:has(>input:where(.svelte-hnm5fr):focus-visible) {outline:2px solid var(--editing, Highlight);}.conflicts.svelte-hnm5fr {display:grid;gap:0.25em;margin:0;padding:0;list-style:none;}.conflicts.svelte-hnm5fr code:where(.svelte-hnm5fr) {display:block;padding:0.45em 0.6em;font:inherit;font-family:var(--fontfamily-monospace, ui-monospace, monospace);white-space:pre-wrap;background:color-mix(in oklab, currentColor 5%, transparent);border-radius:var(--borderradius-tight, 0.25em);}.publish.svelte-hnm5fr {display:grid;gap:0.4em;margin:0;& dt:where(.svelte-hnm5fr) {font-weight:600;}& dd:where(.svelte-hnm5fr) {display:grid;gap:0.4em;margin:0 0 0.5em;}}.log.svelte-hnm5fr {max-block-size:9em;margin:0;padding:0.5em 0.6em;overflow:auto;font:0.8em/1.5 ui-monospace, monospace;list-style:none;background:color-mix(in oklab, currentColor 5%, transparent);border-radius:var(--borderradius-tight, 0.25em);}.actions.svelte-hnm5fr {display:flex;flex-wrap:wrap;justify-content:flex-end;gap:0.5em;margin-block-start:0.25em;}button.svelte-hnm5fr {padding:0.4em 0.75em;font:inherit;font-weight:500;color:var(--color-text-body, CanvasText);background:var(--color-background-menu, Canvas);border:1px solid color-mix(in oklab, currentColor 16%, transparent);border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;&:focus-visible {outline:2px solid var(--editing, Highlight);outline-offset:2px;}}\n\n  @media (hover: hover) {button.svelte-hnm5fr:hover {background:color-mix(in oklab, currentColor 5%, transparent);}\n  }.primary.svelte-hnm5fr {color:var(--color-background-body, Canvas);background:var(--color-link-body, LinkText);border-color:var(--color-link-body, LinkText);}.primary.svelte-hnm5fr:hover {background:color-mix(in oklab, var(--color-link-body, LinkText) 85%, CanvasText);}.primary.danger.svelte-hnm5fr {background:var(--color-icon-alert-danger, #c4554d);border-color:var(--color-icon-alert-danger, #c4554d);}.danger-text.svelte-hnm5fr {margin-inline-end:auto;color:var(--color-icon-alert-danger, #c4554d);}\n\n  /* A board\'s position property: a radio for each, and a new one\'s name. */.positions.svelte-hnm5fr {display:grid;gap:0.4em;margin:0;padding:0;border:0;& legend:where(.svelte-hnm5fr) {margin-block-end:0.4em;padding:0;font-weight:600;}}\n\n  /* A choice of a few: native radios, so the arrow keys move between\n     them, drawn as a segmented control. The chosen one has a border, as\n     well as its fill. */.segmented.svelte-hnm5fr {display:inline-flex;justify-self:start;padding:0.2em;background:color-mix(in oklab, currentColor 6%, transparent);border-radius:var(--borderradius-tight, 0.25em);& label:where(.svelte-hnm5fr) {position:relative;display:block;padding:0.3em 0.9em;color:inherit;border:1px solid transparent;border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;}& input:where(.svelte-hnm5fr) {position:absolute;inset:0;margin:0;opacity:0;cursor:pointer;}& label:where(.svelte-hnm5fr):has(>input:where(.svelte-hnm5fr):checked) {background:var(--color-background-menu, Canvas);border-color:color-mix(in oklab, currentColor 20%, transparent);}& label:where(.svelte-hnm5fr):has(>input:where(.svelte-hnm5fr):focus-visible) {outline:2px solid var(--editing, Highlight);}}.vowel-toast.svelte-hnm5fr {position:fixed;inset:auto 0.75em 1.25em auto;margin:0;gap:0.75em;align-items:center;max-inline-size:min(35em, 90vw);padding:0.6em 0.6em 0.6em 0.9em;border:0;font:inherit;color:#fff;background:#2f3437;border-radius:var(--borderradius-tight, 0.25em);\n    /* The surfaces\' soft shadow (chrome.js). */box-shadow:0 0 0.4em -0.3em var(--color-primary-02, #454545), 0 -0.1em 0.9em -0.7em var(--color-primary-02, #454545);&:popover-open {display:flex;}}.vowel-toast.error.svelte-hnm5fr {background:#b4423c;}.vowel-toast.warning.svelte-hnm5fr {background:#8c6a12;}.vowel-toast.svelte-hnm5fr button:where(.svelte-hnm5fr) {padding:0.25em 0.6em;color:#fff;background:rgb(255 255 255 / 0.15);border:0;}.vowel-toast.svelte-hnm5fr .dismiss:where(.svelte-hnm5fr) {display:flex;padding:0.3em;background:none;}'
	};

	function Dialogs($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$4);

		const binding_group = [];
		const binding_group_1 = [];
		const binding_group_2 = [];

		// Every modal the editor asks with (store.svelte.js, ask), and the
		// toast. One dialog at a time; Escape or the backdrop cancels.
		const dialog = user_derived(() => ui.dialog);

		let form = state(proxy({}));

		// A publish, once it is asked for: what it has said, and how it ended.
		let run = state(proxy({ phase: "ready", lines: [], error: "", url: "" }));

		user_effect(() => {
			if (!get$1(dialog)) return;

			set(
				form,
				{
					// A footnote is one line, as its markdown is: a source and its
					// comment (`./notes.md|p. 213`), or a label.
					value: get$1(dialog).kind === "footnote"
						? get$1(dialog).source
							? [get$1(dialog).source, get$1(dialog).label].filter(Boolean).join("|")
							: get$1(dialog).label ?? ""
						: get$1(dialog).value ?? "",

					title: get$1(dialog).kind === "newPage"
						? get$1(dialog).titleValue ?? ""
						: get$1(dialog).kind === "footnote" ? get$1(dialog).label ?? "" : get$1(dialog).title ?? "",
					url: get$1(dialog).kind === "footnote" ? get$1(dialog).source ?? "" : get$1(dialog).url ?? "",
					alt: get$1(dialog).alt ?? "",
					caption: get$1(dialog).caption ?? "",
					file: null,
					pageKind: get$1(dialog).pageKind ?? "page",
					// A board's position property: one its pages have, else a new one.
					choice: get$1(dialog).kind === "position" ? get$1(dialog).keys?.[0] ?? "" : "",
					folder: get$1(dialog).folder ?? "",
					listing: get$1(dialog).kind === "listing" ? readListing(get$1(dialog).value ?? "./*") : null,
					projectName: "",
					token: "",
					password: ""
				},
				true
			);

			set(run, { phase: "ready", lines: [], error: "", url: "" }, true);
		});

		/**
		 * A footnote's line as a citation's source and comment, or a label:
		 * a source is a page's file (`./`, `../`, `~/`) or a url, and what
		 * follows its first `|` is the comment.
		 * @param {string} line
		 */
		function readFootnote(line) {
			const text = line.trim();

			if (!(/^(\.{1,2}\/|~\/|https?:\/\/)/).test(text)) return { source: "", label: text };

			const [source, ...comment] = text.split("|");

			return { source: source.trim(), label: comment.join("|").trim() };
		}

		// The link bar's suggestions: the same picker the page's own triggers
		// open (LinkMenu.svelte), anchored to the field. A url on another
		// site has nothing to suggest, so it is left alone.
		let field = state(null);

		let linkEntries = state(proxy([]));
		let linkHeadings = state(proxy([]));

		// As in LinkMenu.svelte: a build is what makes an answer stale.
		let built = state(0);

		user_effect(() => onSiteChange(() => set(built, get$1(built) + 1)));

		const linkQuery = user_derived(() => get$1(dialog)?.kind === "link" ? get$1(form).value ?? "" : "");
		const suggesting = user_derived(() => get$1(dialog)?.kind === "link" && !(/^(https?:)?\/\//i).test(get$1(linkQuery).trim()));

		user_effect(() => {
			if (!get$1(suggesting)) return;

			get$1(built);
			linkList("url", app.path).then((result) => set(linkEntries, result, true));
		});

		const linkSection = user_derived(() => get$1(suggesting)
			? sectionOf(get$1(linkEntries), get$1(linkQuery))
			: null);

		user_effect(() => {
			const page = get$1(linkSection)?.page;

			if (!page) return;

			get$1(built);
			headingList(page).then((result) => set(linkHeadings, result, true));
		});

		const linkItems = user_derived(() => {
			if (!get$1(suggesting)) return [];
			if (get$1(linkSection)) return headingItems(get$1(linkHeadings), get$1(linkSection).query);

			return rankLinks(get$1(linkEntries), get$1(linkQuery)).map(linkItem);
		});

		/** A chosen page or heading is the answer: the bar applies the link. */
		function chooseLink(item) {
			if (item.heading) return close(`${get$1(linkSection).page.url}#${item.heading.anchor}`);

			close(item.entry.url);
		}

		// The site's pages that a page preview's query names, by title or url.
		const matches = user_derived(() => {
			if (get$1(dialog)?.kind !== "pagePreview") return [];

			const query = (get$1(form).value ?? "").trim().toLowerCase();
			const pages = get$1(dialog).pages ?? [];

			if (!query) return pages.slice(0, 8);

			return pages.filter((page) => page.name.toLowerCase().includes(query) || page.url.includes(query)).slice(0, 8);
		});

		function close(value = null) {
			// A publish under way finishes before its dialog can go.
			if (get$1(dialog)?.kind === "publish" && get$1(run).phase === "running") return;

			get$1(dialog)?.resolve(value);
		}

		const SIGNED_IN = {
			environment: "with CLOUDFLARE_API_TOKEN",
			saved: "with a saved token",
			wrangler: "with wrangler's login"
		};

		/** A line of what a command says as it goes, without its colors. */
		function progress(frame) {
			const text = String(frame?.message ?? "").replace(/\x1b\[[0-9;]*m/g, "").trim();

			if (text) get$1(run).lines = [
				...get$1(run).lines,
				...text.split("\n").map((line) => line.trim()).filter(Boolean)
			].slice(-6);
		}

		/**
		 * Saves what was typed to sign in, then publishes: the site to
		 * Cloudflare Pages and its records to AT Protocol (`vowel publish`).
		 */
		async function publishNow() {
			const status = get$1(dialog).status;
			const projectName = status.projectName ?? get$1(form).projectName.trim();

			if (!projectName) {
				get$1(run).error = "Name the Cloudflare Pages project to publish to.";

				return;
			}

			set(run, { phase: "running", lines: [], error: "", url: "" }, true);

			try {
				await get$1(dialog).save?.();

				if (get$1(form).token.trim()) await command("cloudflare-token", { token: get$1(form).token.trim() }, { progress });
				if (get$1(form).password.trim()) await command("atproto-password", { password: get$1(form).password.trim() }, { progress });

				await command("publish", { projectName }, { progress });

				get$1(run).url = status.domain
					? `https://${status.domain}`
					: `https://${projectName}.pages.dev`;

				get$1(run).phase = "done";
			} catch(error) {
				get$1(run).error = error.message;
				get$1(run).phase = "failed";
			}
		}

		const isBar = user_derived(() => get$1(dialog)?.kind === "link" || get$1(dialog)?.kind === "footnote");

		function onkeydown(event) {
			if (!get$1(dialog)) return;

			// A modal is a <dialog>: Escape is its own close request.
			if (event.key === "Escape" && get$1(isBar)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				close(null);
			}

			if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				submit();
			}
		}

		function submit() {
			if (!get$1(dialog)) return;

			const kind = get$1(dialog).kind;

			if (kind === "confirm") return close(true);

			if (kind === "publish") return get$1(run).phase === "done"
				? close(true)
				: get$1(run).phase === "running" ? undefined : publishNow();

			if (kind === "prompt" || kind === "markdown" || kind === "link") return close(get$1(form).value);
			if (kind === "footnote") return close(readFootnote(get$1(form).value ?? ""));

			if (kind === "pagePreview") {
				const title = (get$1(form).value ?? "").trim();

				if (get$1(matches).length) return close({ url: get$1(matches)[0].url });
				if (title) return close({ create: title });

				return;
			}

			if (kind === "listing") return close(writeListing(get$1(form).listing));

			if (kind === "position") {
				const key = get$1(form).choice ? get$1(form).choice : (get$1(form).value ?? "").trim();

				if (!(/^[\w-]+$/).test(key) || get$1(dialog).reserved?.includes(key)) return;

				return close(key);
			}

			if (kind === "image") {
				if (!get$1(form).file && !get$1(form).url.trim()) return;

				return close({
					url: get$1(form).url.trim(),
					alt: get$1(form).alt,
					caption: get$1(form).caption,
					file: get$1(form).file
				});
			}

			if (kind === "newPage") {
				if (!get$1(form).title.trim()) return;

				return close({
					title: get$1(form).title.trim(),
					kind: get$1(form).pageKind,
					folder: get$1(form).folder
				});
			}
		}

		/**
		 * A press anywhere but on the link's or footnote's bar cancels it, as
		 * a popover's light dismiss would. Listened for after the press that
		 * opened it.
		 */
		function dismissOutside(element) {
			const down = (event) => {
				if (!element.contains(event.target)) close(null);
			};

			const timer = setTimeout(() => document.addEventListener("pointerdown", down, true));

			return () => {
				clearTimeout(timer);
				document.removeEventListener("pointerdown", down, true);
			};
		}

		/** Just above the menubar, at the window's end as it is. */
		function aboveMenubar(element) {
			const bar = document.querySelector(".vowel-dock")?.getBoundingClientRect();

			element.style.insetBlockEnd = `${bar ? window.innerHeight - bar.top + 8 : 64}px`;
		}

		/**
		 * Opens a modal as the page's own <dialog>: the page behind is inert,
		 * focus stays in it and goes back where it was, and Escape (or a
		 * click outside, where closedby is supported) cancels it.
		 */
		function modal(element) {
			// The dialog is removed rather than closed, so the browser doesn't
			// give focus back: this does, unless it was in the page's text,
			// which the editor puts its own caret back into.
			const opener = document.activeElement;

			const cancel = (event) => {
				event.preventDefault();
				close(null);
			};

			// A close the cancel couldn't stop, as a second Escape.
			const closed = () => close(null);

			element.addEventListener("cancel", cancel);
			element.addEventListener("close", closed);
			element.showModal();

			// The dialog takes focus itself, not its first field (per Sam): Tab
			// goes on into it.
			element.focus();

			return () => {
				element.removeEventListener("cancel", cancel);
				element.removeEventListener("close", closed);

				if (element.open) element.close();
				if (opener?.isConnected && !opener.closest(".svedit-canvas")) opener.focus();
			};
		}

		function focus(element) {
			requestAnimationFrame(() => {
				element.focus();

				if (element.select && element.tagName === "INPUT") element.select();
			});
		}

		/** Shows the toast while there is one, above the menubar, and on top. */
		function showToast(element) {
			user_effect(() => {
				if (!ui.toast) {
					if (element.matches(":popover-open")) element.hidePopover();

					return;
				}

				if (element.matches(":popover-open")) element.hidePopover();

				element.showPopover();
				aboveMenubar(element);
			});
		}

		function pick(event) {
			const file = event.currentTarget.files?.[0];

			if (!file) return;

			get$1(form).file = file;
			get$1(form).url = file.name;

			if (!get$1(form).alt) get$1(form).alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
		}

		var fragment = root_42();

		event('keydown', $window, onkeydown, true);

		var node = first_child(fragment);

		{
			var consequent_3 = ($$anchor) => {
				var form_1 = root_4$4();
				var node_1 = child(form_1);

				{
					var consequent_1 = ($$anchor) => {
						var fragment_1 = root$5();
						var span = first_child(fragment_1);

						html(span, () => ICONS.link, true);

						var input = sibling(span, 2);
						effect(() => bind_value(input, () => get$1(form).value, ($$value) => get$1(form).value = $$value));
						bind_this(input, ($$value) => set(field, $$value), () => get$1(field));
						action(input, ($$node) => focus?.($$node));

						var node_2 = sibling(input, 2);

						{
							var consequent = ($$anchor) => {
								{
									let $0 = user_derived(() => get$1(linkSection) ? "Link to a heading" : "Link to a page");

									Picker($$anchor, {
										get items() {
											return get$1(linkItems);
										},

										get label() {
											return get$1($0);
										},

										get anchor() {
											return get$1(field);
										},

										get at() {
											return get$1(linkQuery);
										},
										onchoose: chooseLink,
										ondismiss: () => close(null)
									});
								}
							};

							if_block(node_2, ($$render) => {
								if (get$1(field)) $$render(consequent);
							});
						}

						append($$anchor, fragment_1);
					};

					var alternate = ($$anchor) => {
						var fragment_3 = root_2$5();
						var span_1 = first_child(fragment_3);

						html(span_1, () => ICONS.footnote, true);

						var input_1 = sibling(span_1, 2);
						effect(() => bind_value(input_1, () => get$1(form).value, ($$value) => get$1(form).value = $$value));
						action(input_1, ($$node) => focus?.($$node));

						var datalist = sibling(input_1, 2);

						each(datalist, 21, () => get$1(dialog).labels ?? [], index, ($$anchor, label) => {
							var option = root_1$5();
							var option_value = {};

							template_effect(() => {
								if (option_value !== (option_value = get$1(label))) {
									option.value = (option.__value = option_value) ?? '';
								}
							});

							append($$anchor, option);
						});
						append($$anchor, fragment_3);
					};

					if_block(node_1, ($$render) => {
						if (get$1(dialog).kind === "link") $$render(consequent_1); else $$render(alternate, -1);
					});
				}

				var node_3 = sibling(node_1, 2);

				{
					var consequent_2 = ($$anchor) => {
						var button = root_3$4();

						html(button, () => ICONS.trash, true);
						delegated('click', button, () => close(""));
						append($$anchor, button);
					};

					if_block(node_3, ($$render) => {
						if (get$1(dialog).remove) $$render(consequent_2);
					});
				}

				var button_1 = sibling(node_3, 2);

				html(button_1, () => ICONS.close, true);

				var button_2 = sibling(button_1, 2);

				html(button_2, () => ICONS.check, true);
				attach(form_1, () => aboveMenubar);
				attach(form_1, () => dismissOutside);
				template_effect(() => set_attribute(form_1, 'aria-label', get$1(dialog).kind === "link" ? "Link" : "Footnote"));

				event('submit', form_1, (event) => {
					event.preventDefault();
					submit();
				});

				delegated('click', button_1, () => close(null));
				append($$anchor, form_1);
			};

			var consequent_30 = ($$anchor) => {
				var dialog_1 = root_39();
				let classes;
				var form_2 = child(dialog_1);
				var node_4 = child(form_2);

				{
					var consequent_4 = ($$anchor) => {
						var fragment_4 = root_6$4();
						var p = sibling(first_child(fragment_4), 2);
						var text_1 = only_child(p);
						var ul = sibling(p, 2);

						each(ul, 21, () => get$1(dialog).conflicts, index, ($$anchor, text) => {
							var li = root_5$4();
							var code = child(li);
							var text_2 = only_child(code);
							template_effect(($0) => set_text(text_2, `${$0 ?? ''}${get$1(text).length > 140 ? "…" : ""}`), [() => get$1(text).slice(0, 140)]);
							append($$anchor, li);
						});

						var div = sibling(ul, 4);
						var button_3 = child(div);
						var button_4 = sibling(button_3, 2);
						var button_5 = sibling(button_4, 2);
						template_effect(() => set_text(text_1, `${get$1(dialog).message ?? ''} Someone, or another program, edited the same blocks you did:`));
						delegated('click', button_3, () => close("cancel"));
						delegated('click', button_4, () => close("reload"));
						delegated('click', button_5, () => close("overwrite"));
						append($$anchor, fragment_4);
					};

					var consequent_6 = ($$anchor) => {
						var fragment_5 = root_9$3();
						var h2 = first_child(fragment_5);
						var text_3 = only_child(h2, true);
						var p_1 = sibling(h2, 2);
						var text_4 = only_child(p_1, true);
						var div_1 = sibling(p_1, 2);
						var node_5 = child(div_1);

						{
							var consequent_5 = ($$anchor) => {
								var fragment_6 = root_7$3();
								var button_6 = first_child(fragment_6);

								action(button_6, ($$node) => focus?.($$node));

								var button_7 = sibling(button_6, 2);
								var text_5 = only_child(button_7, true);

								template_effect(() => set_text(text_5, get$1(dialog).confirm ?? "OK"));
								delegated('click', button_6, () => close(false));
								append($$anchor, fragment_6);
							};

							var alternate_1 = ($$anchor) => {
								var fragment_7 = root_8$3();
								var button_8 = first_child(fragment_7);
								var button_9 = sibling(button_8, 2);
								var text_6 = only_child(button_9, true);

								action(button_9, ($$node) => focus?.($$node));
								template_effect(() => set_text(text_6, get$1(dialog).confirm ?? "OK"));
								delegated('click', button_8, () => close(false));
								append($$anchor, fragment_7);
							};

							if_block(node_5, ($$render) => {
								if (get$1(dialog).danger) $$render(consequent_5); else $$render(alternate_1, -1);
							});
						}

						template_effect(() => {
							set_text(text_3, get$1(dialog).title);
							set_text(text_4, get$1(dialog).message);
						});

						append($$anchor, fragment_5);
					};

					var consequent_15 = ($$anchor) => {
						const status = user_derived(() => get$1(dialog).status);
						var fragment_8 = root_21();
						var h2_1 = first_child(fragment_8);
						var text_7 = only_child(h2_1);
						var p_2 = sibling(h2_1, 2);
						var text_8 = only_child(p_2);
						var dl = sibling(p_2, 2);
						var dd = sibling(child(dl), 2);
						var node_6 = child(dd);

						{
							var consequent_7 = ($$anchor) => {
								var p_3 = root_10$2();
								var code_1 = sibling(child(p_3));
								var text_9 = only_child(code_1, true);
								var code_2 = sibling(code_1, 2);
								var text_10 = only_child(code_2, true);

								template_effect(() => {
									set_text(text_9, get$1(status).projectName);
									set_text(text_10, get$1(status).domain ?? `${get$1(status).projectName}.pages.dev`);
								});

								append($$anchor, p_3);
							};

							var alternate_2 = ($$anchor) => {
								var fragment_9 = root_11$1();
								var label_1 = first_child(fragment_9);
								var input_2 = sibling(child(label_1));
								bind_value(input_2, () => get$1(form).projectName, ($$value) => get$1(form).projectName = $$value);
								append($$anchor, fragment_9);
							};

							if_block(node_6, ($$render) => {
								if (get$1(status).projectName) $$render(consequent_7); else $$render(alternate_2, -1);
							});
						}

						var node_7 = sibling(node_6, 2);

						{
							var consequent_8 = ($$anchor) => {
								var p_4 = root_12$1();
								var text_11 = only_child(p_4);

								template_effect(() => set_text(text_11, `Signed in ${SIGNED_IN[get$1(status).cloudflare.signedIn] ?? ''}.`));
								append($$anchor, p_4);
							};

							var alternate_3 = ($$anchor) => {
								var fragment_10 = root_13$1();
								var label_2 = first_child(fragment_10);
								var input_3 = sibling(child(label_2));

								var p_5 = sibling(label_2, 2);
								var a = sibling(child(p_5));
								template_effect(() => set_attribute(a, 'href', get$1(status).cloudflare.tokenPage));
								bind_value(input_3, () => get$1(form).token, ($$value) => get$1(form).token = $$value);
								append($$anchor, fragment_10);
							};

							if_block(node_7, ($$render) => {
								if (get$1(status).cloudflare.signedIn) $$render(consequent_8); else $$render(alternate_3, -1);
							});
						}

						var node_8 = sibling(dd, 2);

						{
							var consequent_10 = ($$anchor) => {
								var fragment_11 = root_15$1();
								var dd_1 = sibling(first_child(fragment_11), 2);
								var p_6 = child(dd_1);
								var code_3 = sibling(child(p_6));
								var text_12 = only_child(code_3, true);

								var node_9 = sibling(p_6, 2);

								{
									var consequent_9 = ($$anchor) => {
										var fragment_12 = root_14$1();
										var label_3 = first_child(fragment_12);
										var input_4 = sibling(child(label_3));

										var p_7 = sibling(label_3, 2);
										var a_1 = sibling(child(p_7));
										template_effect(() => set_attribute(a_1, 'href', get$1(status).atproto.passwordPage));
										bind_value(input_4, () => get$1(form).password, ($$value) => get$1(form).password = $$value);
										append($$anchor, fragment_12);
									};

									if_block(node_9, ($$render) => {
										if (!get$1(status).atproto.signedIn) $$render(consequent_9);
									});
								}
								template_effect(() => set_text(text_12, get$1(status).atproto.did));
								append($$anchor, fragment_11);
							};

							if_block(node_8, ($$render) => {
								if (get$1(status).atproto) $$render(consequent_10);
							});
						}

						var node_10 = sibling(dl, 2);

						{
							var consequent_11 = ($$anchor) => {
								var ol = root_17$1();

								each(ol, 21, () => get$1(run).lines, index, ($$anchor, line) => {
									var li_1 = root_16$1();
									var text_13 = only_child(li_1, true);

									template_effect(() => set_text(text_13, get$1(line)));
									append($$anchor, li_1);
								});
								append($$anchor, ol);
							};

							if_block(node_10, ($$render) => {
								if (get$1(run).lines.length) $$render(consequent_11);
							});
						}

						var node_11 = sibling(node_10, 2);

						{
							var consequent_12 = ($$anchor) => {
								var p_8 = root_18$1();
								var text_14 = only_child(p_8, true);

								template_effect(() => set_text(text_14, get$1(run).error));
								append($$anchor, p_8);
							};

							if_block(node_11, ($$render) => {
								if (get$1(run).error) $$render(consequent_12);
							});
						}

						var node_12 = sibling(node_11, 2);

						{
							var consequent_13 = ($$anchor) => {
								var p_9 = root_19();
								var a_2 = sibling(child(p_9));
								var text_15 = only_child(a_2, true);

								template_effect(() => {
									set_attribute(a_2, 'href', get$1(run).url);
									set_text(text_15, get$1(run).url);
								});

								append($$anchor, p_9);
							};

							if_block(node_12, ($$render) => {
								if (get$1(run).phase === "done") $$render(consequent_13);
							});
						}

						var div_2 = sibling(node_12, 2);
						var node_13 = child(div_2);

						{
							var consequent_14 = ($$anchor) => {
								var button_10 = root_20();

								action(button_10, ($$node) => focus?.($$node));
								append($$anchor, button_10);
							};

							var alternate_4 = ($$anchor) => {
								var fragment_13 = root_8$3();
								var button_11 = first_child(fragment_13);
								var button_12 = sibling(button_11, 2);
								var text_16 = only_child(button_12, true);

								template_effect(() => {
									button_11.disabled = get$1(run).phase === "running";
									button_12.disabled = get$1(run).phase === "running";

									set_text(text_16, get$1(run).phase === "running"
										? "Publishing…"
										: get$1(run).phase === "failed" ? "Try again" : "Publish");
								});

								delegated('click', button_11, () => close(null));
								append($$anchor, fragment_13);
							};

							if_block(node_13, ($$render) => {
								if (get$1(run).phase === "done") $$render(consequent_14); else $$render(alternate_4, -1);
							});
						}

						template_effect(() => {
							set_text(text_7, `Publish ${get$1(status).name ?? "the site" ?? ''}`);
							set_text(text_8, `The whole site is built and published, not only this page${get$1(dialog).unsaved ? ", and your edits are saved first" : ""}.`);
						});

						append($$anchor, fragment_8);
					};

					var consequent_17 = ($$anchor) => {
						var fragment_14 = root_22();
						var h2_2 = first_child(fragment_14);
						var text_17 = only_child(h2_2, true);
						var label_4 = sibling(h2_2, 2);
						var text_18 = child(label_4);
						var input_5 = sibling(text_18);

						var node_14 = sibling(label_4, 2);

						{
							var consequent_16 = ($$anchor) => {
								var p_10 = root_12$1();
								var text_19 = only_child(p_10, true);

								template_effect(() => set_text(text_19, get$1(dialog).hint));
								append($$anchor, p_10);
							};

							if_block(node_14, ($$render) => {
								if (get$1(dialog).hint) $$render(consequent_16);
							});
						}

						var div_3 = sibling(node_14, 2);
						var button_13 = child(div_3);
						var button_14 = sibling(button_13, 2);
						var text_20 = only_child(button_14, true);

						template_effect(() => {
							set_text(text_17, get$1(dialog).title);
							set_text(text_18, get$1(dialog).label);
							set_text(text_20, get$1(dialog).confirm ?? "OK");
						});

						bind_value(input_5, () => get$1(form).value, ($$value) => get$1(form).value = $$value);
						delegated('click', button_13, () => close(null));
						append($$anchor, fragment_14);
					};

					var consequent_19 = ($$anchor) => {
						var fragment_15 = root_25();
						var label_5 = sibling(first_child(fragment_15), 2);
						var input_6 = sibling(child(label_5));

						var div_4 = sibling(label_5, 2);
						var node_15 = child(div_4);

						each(node_15, 17, () => get$1(matches), (page) => page.path, ($$anchor, page) => {
							var button_15 = root_23();
							var span_2 = child(button_15);
							var text_21 = only_child(span_2, true);
							var span_3 = sibling(span_2);
							var text_22 = only_child(span_3, true);

							template_effect(() => {
								set_text(text_21, get$1(page).name);
								set_text(text_22, get$1(page).url);
							});

							delegated('click', button_15, () => close({ url: get$1(page).url }));
							append($$anchor, button_15);
						});

						var node_16 = sibling(node_15, 2);

						{
							var consequent_18 = ($$anchor) => {
								var button_16 = root_24();
								var span_4 = child(button_16);

								html(span_4, () => ICONS.filePlus, true);

								var span_5 = sibling(span_4);
								var text_23 = only_child(span_5);
								template_effect(($0) => set_text(text_23, `New page “${$0 ?? ''}” inside this one`), [() => (get$1(form).value ?? "").trim()]);
								delegated('click', button_16, () => close({ create: (get$1(form).value ?? "").trim() }));
								append($$anchor, button_16);
							};

							var d = user_derived(() => (get$1(form).value ?? "").trim());

							if_block(node_16, ($$render) => {
								if (get$1(d)) $$render(consequent_18);
							});
						}

						var div_5 = sibling(div_4, 2);
						var button_17 = only_child(div_5);

						bind_value(input_6, () => get$1(form).value, ($$value) => get$1(form).value = $$value);
						delegated('click', button_17, () => close(null));
						append($$anchor, fragment_15);
					};

					var consequent_21 = ($$anchor) => {
						var fragment_16 = root_29();
						var label_6 = sibling(first_child(fragment_16), 2);
						var input_7 = sibling(child(label_6));

						var div_6 = sibling(label_6, 4);

						each(div_6, 21, () => VIEWS, index, ($$anchor, view) => {
							var label_7 = root_26();
							var input_8 = child(label_7);

							var input_8_value;
							var text_24 = sibling(input_8, 1, true);

							template_effect(() => {
								if (input_8_value !== (input_8_value = get$1(view).id)) {
									input_8.value = (input_8.__value = input_8_value) ?? '';
								}

								set_text(text_24, get$1(view).label);
							});

							bind_group(
								binding_group,
								[],
								input_8,
								() => {
									get$1(view).id;

									return get$1(form).listing.view;
								},
								($$value) => get$1(form).listing.view = $$value
							);

							append($$anchor, label_7);
						});

						var node_17 = sibling(div_6, 2);

						{
							var consequent_20 = ($$anchor) => {
								var fragment_17 = root_27();
								var label_8 = first_child(fragment_17);
								var input_9 = sibling(child(label_8));

								var label_9 = sibling(label_8, 4);
								var input_10 = sibling(child(label_9));

								var label_10 = sibling(label_9, 4);
								var input_11 = sibling(child(label_10));
								bind_value(input_9, () => get$1(form).listing.column, ($$value) => get$1(form).listing.column = $$value);
								bind_value(input_10, () => get$1(form).listing.columns, ($$value) => get$1(form).listing.columns = $$value);
								bind_value(input_11, () => get$1(form).listing.position, ($$value) => get$1(form).listing.position = $$value);
								append($$anchor, fragment_17);
							};

							if_block(node_17, ($$render) => {
								if (get$1(form).listing.view === "kanban") $$render(consequent_20);
							});
						}

						var label_11 = sibling(node_17, 2);
						var text_25 = child(label_11);
						var input_12 = sibling(text_25);

						var div_7 = sibling(label_11, 2);
						var label_12 = child(div_7);
						var select = sibling(child(label_12));

						each(select, 21, () => ORDERINGS, index, ($$anchor, ordering) => {
							var option_1 = root_28();
							var text_26 = only_child(option_1, true);
							var option_1_value = {};

							template_effect(() => {
								set_text(text_26, get$1(ordering).label);

								if (option_1_value !== (option_1_value = get$1(ordering).id)) {
									option_1.value = (option_1.__value = option_1_value) ?? '';
								}
							});

							append($$anchor, option_1);
						});
						init_select(select);

						var label_13 = sibling(label_12, 2);
						var input_13 = sibling(child(label_13));

						var label_14 = sibling(label_13, 2);
						var input_14 = sibling(child(label_14));

						var label_15 = sibling(div_7, 2);
						var input_15 = child(label_15);

						var label_16 = sibling(label_15, 2);
						var input_16 = child(label_16);

						var p_11 = sibling(label_16, 2);
						var text_27 = only_child(p_11, true);
						var div_8 = sibling(p_11, 2);
						var button_18 = child(div_8);

						template_effect(
							($0) => {
								set_text(text_25, get$1(form).listing.view === "table" ? "Columns" : "Show");
								set_text(text_27, $0);
							},
							[() => writeListing(get$1(form).listing)]
						);

						bind_value(input_7, () => get$1(form).listing.pages, ($$value) => get$1(form).listing.pages = $$value);
						bind_value(input_12, () => get$1(form).listing.properties, ($$value) => get$1(form).listing.properties = $$value);
						bind_select_value(select, () => get$1(form).listing.ordering, ($$value) => get$1(form).listing.ordering = $$value);
						bind_value(input_13, () => get$1(form).listing.count, ($$value) => get$1(form).listing.count = $$value);
						bind_value(input_14, () => get$1(form).listing.tag, ($$value) => get$1(form).listing.tag = $$value);
						bind_checked(input_15, () => get$1(form).listing.reverse, ($$value) => get$1(form).listing.reverse = $$value);
						bind_checked(input_16, () => get$1(form).listing.content, ($$value) => get$1(form).listing.content = $$value);
						delegated('click', button_18, () => close(null));
						append($$anchor, fragment_16);
					};

					var consequent_24 = ($$anchor) => {
						var fragment_18 = root_33();
						var p_12 = sibling(first_child(fragment_18), 2);
						var text_28 = only_child(p_12);
						var fieldset = sibling(p_12, 4);
						var node_18 = sibling(child(fieldset), 2);

						each(node_18, 17, () => get$1(dialog).keys, index, ($$anchor, key) => {
							var label_17 = root_30();
							var input_17 = child(label_17);

							var input_17_value;
							var code_4 = sibling(input_17);
							var text_29 = only_child(code_4, true);

							template_effect(() => {
								if (input_17_value !== (input_17_value = get$1(key))) {
									input_17.value = (input_17.__value = input_17_value) ?? '';
								}

								set_text(text_29, get$1(key));
							});

							bind_group(
								binding_group_1,
								[],
								input_17,
								() => {
									get$1(key);

									return get$1(form).choice;
								},
								($$value) => get$1(form).choice = $$value
							);

							append($$anchor, label_17);
						});

						var label_18 = sibling(node_18, 2);
						var input_18 = child(label_18);
						input_18.value = input_18.__value = '';

						var node_19 = sibling(label_18, 2);

						{
							var consequent_22 = ($$anchor) => {
								var input_19 = root_31();
								effect(() => bind_value(input_19, () => get$1(form).value, ($$value) => get$1(form).value = $$value));
								action(input_19, ($$node) => focus?.($$node));
								append($$anchor, input_19);
							};

							if_block(node_19, ($$render) => {
								if (!get$1(form).choice) $$render(consequent_22);
							});
						}

						var node_20 = sibling(fieldset, 2);

						{
							var consequent_23 = ($$anchor) => {
								var p_13 = root_32();
								var code_5 = child(p_13);
								var text_30 = only_child(code_5, true);
								template_effect(($0) => set_text(text_30, $0), [() => (get$1(form).value ?? "").trim()]);
								append($$anchor, p_13);
							};

							var d_1 = user_derived(() => !get$1(form).choice && get$1(dialog).reserved?.includes((get$1(form).value ?? "").trim()));

							if_block(node_20, ($$render) => {
								if (get$1(d_1)) $$render(consequent_23);
							});
						}

						var div_9 = sibling(node_20, 2);
						var button_19 = child(div_9);
						var button_20 = sibling(button_19, 2);

						template_effect(
							($0) => {
								set_text(text_28, `Moving a card up or down changes its place in the list. Vowel keeps each page's place in a property of the page, numbered from 1, so every card in the column is renumbered: the files of these ${get$1(dialog).count ?? ''} pages change.`);
								button_20.disabled = $0;
							},
							[
								() => !get$1(form).choice && (!(/^[\w-]+$/).test((get$1(form).value ?? "").trim()) || get$1(dialog).reserved?.includes((get$1(form).value ?? "").trim()))
							]
						);

						bind_group(binding_group_1, [], input_18, () => get$1(form).choice, ($$value) => get$1(form).choice = $$value);
						delegated('click', button_19, () => close(null));
						append($$anchor, fragment_18);
					};

					var consequent_25 = ($$anchor) => {
						var fragment_19 = root_34();
						var h2_3 = first_child(fragment_19);
						var text_31 = only_child(h2_3, true);
						var textarea = sibling(h2_3, 2);
						effect(() => bind_value(textarea, () => get$1(form).value, ($$value) => get$1(form).value = $$value));
						action(textarea, ($$node) => focus?.($$node));

						var div_10 = sibling(textarea, 4);
						var button_21 = child(div_10);
						template_effect(() => set_text(text_31, get$1(dialog).title));
						delegated('click', button_21, () => close(null));
						append($$anchor, fragment_19);
					};

					var consequent_26 = ($$anchor) => {
						var fragment_20 = root_35();
						var label_19 = sibling(first_child(fragment_20), 2);
						var span_6 = child(label_19);
						var text_32 = only_child(span_6, true);
						var input_20 = sibling(span_6, 2);

						var label_20 = sibling(label_19, 2);
						var input_21 = sibling(child(label_20));

						var label_21 = sibling(label_20, 2);
						var input_22 = sibling(child(label_21));

						var label_22 = sibling(label_21, 2);
						var input_23 = sibling(child(label_22));

						var div_11 = sibling(label_22, 2);
						var button_22 = child(div_11);
						var button_23 = sibling(button_22, 2);
						var text_33 = only_child(button_23, true);

						template_effect(() => {
							set_text(text_32, get$1(form).file
								? `Upload ${get$1(form).file.name}`
								: "Choose a file to upload");

							set_text(text_33, get$1(form).file ? "Upload" : "Save");
						});

						delegated('change', input_20, pick);
						delegated('input', input_21, () => get$1(form).file = null);
						bind_value(input_21, () => get$1(form).url, ($$value) => get$1(form).url = $$value);
						bind_value(input_22, () => get$1(form).alt, ($$value) => get$1(form).alt = $$value);
						bind_value(input_23, () => get$1(form).caption, ($$value) => get$1(form).caption = $$value);
						delegated('click', button_22, () => close(null));
						append($$anchor, fragment_20);
					};

					var consequent_29 = ($$anchor) => {
						var fragment_21 = root_38();
						var h2_4 = first_child(fragment_21);
						var text_34 = only_child(h2_4);
						var div_12 = sibling(h2_4, 2);
						var label_23 = child(div_12);
						var input_24 = child(label_23);
						input_24.value = input_24.__value = 'page';

						var label_24 = sibling(label_23, 2);
						var input_25 = child(label_24);
						input_25.value = input_25.__value = 'folder';

						var label_25 = sibling(div_12, 2);
						var input_26 = sibling(child(label_25));

						var label_26 = sibling(label_25, 2);
						var select_1 = sibling(child(label_26));

						each(select_1, 21, () => get$1(dialog).folders, index, ($$anchor, folder) => {
							var option_2 = root_28();
							var text_35 = only_child(option_2);
							var option_2_value = {};

							template_effect(
								($0) => {
									set_text(text_35, `${get$1(folder) ? `${get$1(folder)}/` : "The site's root"}${$0 ?? ''}`);

									if (option_2_value !== (option_2_value = get$1(folder))) {
										option_2.value = (option_2.__value = option_2_value) ?? '';
									}
								},
								[
									() => get$1(dialog).newFolders?.includes(get$1(folder)) ? " (new)" : ""
								]
							);

							append($$anchor, option_2);
						});
						init_select(select_1);

						var p_14 = sibling(label_26, 2);
						var text_36 = only_child(p_14, true);
						var node_21 = sibling(p_14, 2);

						{
							var consequent_27 = ($$anchor) => {
								var p_15 = root_36();
								var text_37 = only_child(p_15, true);

								template_effect(() => set_text(text_37, get$1(dialog).error));
								append($$anchor, p_15);
							};

							if_block(node_21, ($$render) => {
								if (get$1(dialog).error) $$render(consequent_27);
							});
						}

						var div_13 = sibling(node_21, 2);
						var node_22 = child(div_13);

						{
							var consequent_28 = ($$anchor) => {
								var button_24 = root_37();

								delegated('click', button_24, () => close({ restore: get$1(dialog).restorable }));
								append($$anchor, button_24);
							};

							if_block(node_22, ($$render) => {
								if (get$1(dialog).restorable) $$render(consequent_28);
							});
						}

						var button_25 = sibling(node_22, 2);

						template_effect(() => {
							set_text(text_34, `New ${get$1(form).pageKind === "folder" ? "folder" : "page"}`);

							set_text(text_36, get$1(form).pageKind === "folder"
								? "A folder is a page with a folder of its own beside it: its subpages go in the folder, and the page lists them."
								: "A markdown file, named after the title.");
						});

						bind_group(binding_group_2, [], input_24, () => get$1(form).pageKind, ($$value) => get$1(form).pageKind = $$value);
						bind_group(binding_group_2, [], input_25, () => get$1(form).pageKind, ($$value) => get$1(form).pageKind = $$value);
						bind_value(input_26, () => get$1(form).title, ($$value) => get$1(form).title = $$value);
						bind_select_value(select_1, () => get$1(form).folder, ($$value) => get$1(form).folder = $$value);
						delegated('click', button_25, () => close(null));
						append($$anchor, fragment_21);
					};

					if_block(node_4, ($$render) => {
						if (get$1(dialog).kind === "conflict") $$render(consequent_4); else if (get$1(dialog).kind === "confirm") $$render(consequent_6, 1); else if (get$1(dialog).kind === "publish") $$render(consequent_15, 2); else if (get$1(dialog).kind === "prompt") $$render(consequent_17, 3); else if (get$1(dialog).kind === "pagePreview") $$render(consequent_19, 4); else if (get$1(dialog).kind === "listing" && get$1(form).listing) $$render(consequent_21, 5); else if (get$1(dialog).kind === "position") $$render(consequent_24, 6); else if (get$1(dialog).kind === "markdown") $$render(consequent_25, 7); else if (get$1(dialog).kind === "image") $$render(consequent_26, 8); else if (get$1(dialog).kind === "newPage") $$render(consequent_29, 9);
					});
				}
				attach(dialog_1, () => modal);

				template_effect(() => classes = set_class(dialog_1, 1, 'vowel-modal vowel-surface svelte-hnm5fr', null, classes, {
					wide: get$1(dialog).wide || get$1(dialog).kind === "markdown"
				}));

				event('submit', form_2, (event) => {
					event.preventDefault();
					submit();
				});

				append($$anchor, dialog_1);
			};

			if_block(node, ($$render) => {
				if (get$1(isBar)) $$render(consequent_3); else if (get$1(dialog)) $$render(consequent_30, 1);
			});
		}

		var div_14 = sibling(node, 2);
		var node_23 = child(div_14);

		{
			var consequent_32 = ($$anchor) => {
				var fragment_22 = root_41();
				var span_7 = first_child(fragment_22);
				var text_38 = only_child(span_7, true);
				var node_24 = sibling(span_7, 2);

				{
					var consequent_31 = ($$anchor) => {
						var button_26 = root_40();
						var text_39 = only_child(button_26, true);

						template_effect(() => set_text(text_39, ui.toast.action.label));

						delegated('click', button_26, () => {
							const action = ui.toast.action;

							ui.toast = null;
							action.run();
						});

						append($$anchor, button_26);
					};

					if_block(node_24, ($$render) => {
						if (ui.toast.action) $$render(consequent_31);
					});
				}

				var button_27 = sibling(node_24, 2);

				html(button_27, () => ICONS.close, true);
				template_effect(() => set_text(text_38, ui.toast.message));
				delegated('click', button_27, () => ui.toast = null);
				append($$anchor, fragment_22);
			};

			if_block(node_23, ($$render) => {
				if (ui.toast) $$render(consequent_32);
			});
		}
		attach(div_14, () => showToast);
		template_effect(() => set_class(div_14, 1, `vowel-toast ${ui.toast?.tone ?? "" ?? ''}`, 'svelte-hnm5fr'));
		append($$anchor, fragment);
		pop();
	}

	delegate(['click', 'change', 'input']);

	var root$4 = from_html(`<input type="checkbox" class="svelte-kn62vv"/>`);
	var root_1$4 = from_html(`<input class="vowel-field svelte-kn62vv" type="number"/>`);
	var root_2$4 = from_html(`<input class="vowel-field svelte-kn62vv" type="date"/>`);
	var root_3$3 = from_html(`<option> </option>`);
	var root_4$3 = from_html(`<select class="vowel-field svelte-kn62vv"></select>`);
	var root_5$3 = from_html(`<button type="button"></button>`);
	var root_6$3 = from_html(`<span class="vowel-badge"> <!></span>`);
	var root_7$2 = from_html(`<input class="vowel-field svelte-kn62vv" placeholder="Add…"/>`);
	var root_8$2 = from_html(`<div class="words svelte-kn62vv"><!> <!></div>`);
	var root_9$2 = from_html(`<textarea class="vowel-field svelte-kn62vv" rows="3"></textarea>`);
	var root_10$1 = from_html(`<input class="vowel-field svelte-kn62vv" type="text"/>`);

	const $$css$3 = {
		hash: 'svelte-kn62vv',
		code: '.vowel-field.svelte-kn62vv {inline-size:100%;}textarea.svelte-kn62vv {resize:vertical;}input[type="checkbox"].svelte-kn62vv {justify-self:start;inline-size:1em;block-size:1em;margin:0.55em 0;accent-color:var(--color-link-body, LinkText);}.words.svelte-kn62vv {display:flex;flex-wrap:wrap;gap:0.25em;align-items:center;& input:where(.svelte-kn62vv) {flex:1;inline-size:auto;min-inline-size:6em;}}'
	};

	function ValueField($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$3);

		// One value, edited as what it is: a list of words as badges, and a
		// scalar as a field of its kind. Objects and lists of objects are rows
		// of their own (PropertyRow.svelte). `onchange` receives the whole new
		// value. With `infer`, text is read as YAML would when its field is
		// left: `3` is a number, `true` a boolean.
		let infer = prop($$props, 'infer', 3, false),
			options = prop($$props, 'options', 19, () => []),
			placeholder = prop($$props, 'placeholder', 3, "Empty"),
			readonly = prop($$props, 'readonly', 3, false),
			label = prop($$props, 'label', 3, "");

		// A list may be written as one word (`styles: ./page.css`).
		const items = user_derived(() => Array.isArray($$props.value)
			? $$props.value
			: $$props.value === null || $$props.value === undefined || $$props.value === "" ? [] : [$$props.value]);

		function addWord(field) {
			const word = field.value.trim();

			if (!word) return;

			$$props.onchange([...get$1(items), word]);
			field.value = "";
		}

		var fragment = comment();
		var node = first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var input = root$4();

				template_effect(
					($0) => {
						set_checked(input, $0);
						input.disabled = readonly();
						set_attribute(input, 'aria-label', label());
					},
					[() => Boolean($$props.value)]
				);

				delegated('change', input, (event) => $$props.onchange(event.currentTarget.checked));
				append($$anchor, input);
			};

			var consequent_1 = ($$anchor) => {
				var input_1 = root_1$4();

				template_effect(() => {
					set_value(input_1, $$props.value ?? "");
					set_attribute(input_1, 'placeholder', placeholder());
					input_1.disabled = readonly();
					set_attribute(input_1, 'aria-label', label());
				});

				delegated('change', input_1, (event) => $$props.onchange(event.currentTarget.value === "" ? null : Number(event.currentTarget.value)));
				append($$anchor, input_1);
			};

			var consequent_2 = ($$anchor) => {
				var input_2 = root_2$4();

				template_effect(
					($0) => {
						set_value(input_2, $0);
						input_2.disabled = readonly();
						set_attribute(input_2, 'aria-label', label());
					},
					[
						() => typeof $$props.value === "string" ? $$props.value.slice(0, 10) : ""
					]
				);

				delegated('change', input_2, (event) => $$props.onchange(event.currentTarget.value || null));
				append($$anchor, input_2);
			};

			var consequent_3 = ($$anchor) => {
				var select = root_4$3();

				each(
					select,
					21,
					() => [
						...new Set([...options(), ...$$props.value ? [$$props.value] : []])
					],
					index,
					($$anchor, option) => {
						var option_1 = root_3$3();
						var text = only_child(option_1, true);
						var option_1_value = {};

						template_effect(() => {
							set_text(text, get$1(option));

							if (option_1_value !== (option_1_value = get$1(option))) {
								option_1.value = (option_1.__value = option_1_value) ?? '';
							}
						});

						append($$anchor, option_1);
					}
				);

				var select_value;

				init_select(select);

				template_effect(() => {
					select.disabled = readonly();
					set_attribute(select, 'aria-label', label());

					if (select_value !== (select_value = $$props.value ?? "")) {
						(
							select.value = (select.__value = select_value) ?? '',
							select_option(select, select_value)
						);
					}
				});

				delegated('change', select, (event) => $$props.onchange(event.currentTarget.value));
				append($$anchor, select);
			};

			var consequent_6 = ($$anchor) => {
				var div = root_8$2();
				var node_1 = child(div);

				each(node_1, 17, () => get$1(items), index, ($$anchor, word, index) => {
					var span = root_6$3();
					var text_1 = child(span);
					var node_2 = sibling(text_1);

					{
						var consequent_4 = ($$anchor) => {
							var button = root_5$3();

							html(button, () => ICONS.close, true);
							template_effect(() => set_attribute(button, 'aria-label', `Remove ${get$1(word) ?? ''}`));
							delegated('click', button, () => $$props.onchange(get$1(items).filter((_, position) => position !== index)));
							append($$anchor, button);
						};

						if_block(node_2, ($$render) => {
							if (!readonly()) $$render(consequent_4);
						});
					}
					template_effect(() => set_text(text_1, get$1(word)));
					append($$anchor, span);
				});

				var node_3 = sibling(node_1, 2);

				{
					var consequent_5 = ($$anchor) => {
						var input_3 = root_7$2();

						template_effect(() => set_attribute(input_3, 'aria-label', `Add to ${label() ?? ''}`));

						delegated('keydown', input_3, (event) => {
							if ((event.key === "Enter" || event.key === ",") && !event.isComposing) {
								event.preventDefault();
								addWord(event.currentTarget);
							}
						});

						event('blur', input_3, (event) => addWord(event.currentTarget));
						append($$anchor, input_3);
					};

					if_block(node_3, ($$render) => {
						if (!readonly()) $$render(consequent_5);
					});
				}
				append($$anchor, div);
			};

			var consequent_7 = ($$anchor) => {
				var textarea = root_9$2();

				template_effect(() => {
					set_value(textarea, $$props.value ?? "");
					set_attribute(textarea, 'placeholder', placeholder());
					textarea.disabled = readonly();
					set_attribute(textarea, 'aria-label', label());
				});

				delegated('input', textarea, (event) => $$props.onchange(event.currentTarget.value));
				append($$anchor, textarea);
			};

			var alternate = ($$anchor) => {
				var input_4 = root_10$1();

				template_effect(() => {
					set_value(input_4, $$props.value ?? "");
					set_attribute(input_4, 'placeholder', placeholder());
					input_4.disabled = readonly();
					set_attribute(input_4, 'aria-label', label());
				});

				delegated('input', input_4, (event) => $$props.onchange(event.currentTarget.value));

				delegated('change', input_4, (event) => {
					if (infer()) $$props.onchange(inferScalar(event.currentTarget.value));
				});

				append($$anchor, input_4);
			};

			if_block(node, ($$render) => {
				if ($$props.shape === "boolean") $$render(consequent); else if ($$props.shape === "number") $$render(consequent_1, 1); else if ($$props.shape === "date") $$render(consequent_2, 2); else if ($$props.shape === "select") $$render(consequent_3, 3); else if ($$props.shape === "list" || $$props.shape === "tags") $$render(consequent_6, 4); else if ($$props.shape === "long") $$render(consequent_7, 5); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['change', 'click', 'keydown', 'input']);

	const rampSettings = [
	  { key: "heading-size", variable: "--fontsize-scale", label: "Heading size", hint: "How much larger h1 is than body text, as a multiple of it", unit: "", min: 0.25, max: 4, step: 0.05, default: 1.5 },
	  { key: "heading-size-decay", variable: "--fontsize-decay", label: "Size decay", hint: "Higher makes subheadings smaller", unit: "", min: 0.5, max: 6, step: 0.1, default: 3 },
	  { key: "h1-letter-spacing", variable: "--letterspacing-h1", label: "h1 letter spacing", unit: "ch", min: -0.1, max: 0.1, step: 0.005, default: -0.01 },
	  { key: "h6-letter-spacing", variable: "--letterspacing-h6", label: "h6 letter spacing", unit: "ch", min: -0.1, max: 0.1, step: 0.005, default: 0 },
	  { key: "letter-spacing-decay", variable: "--letterspacing-decay", label: "Spacing decay", unit: "", min: 0.5, max: 6, step: 0.1, default: 2 },
	  { key: "h1-weight", variable: "--fontweight-h1", label: "h1 weight", unit: "", min: 100, max: 900, step: 10, default: 800 },
	  { key: "h6-weight", variable: "--fontweight-h6", label: "h6 weight", unit: "", min: 100, max: 900, step: 10, default: 600 },
	  { key: "weight-decay", variable: "--fontweight-decay", label: "Weight decay", unit: "", min: 0.5, max: 6, step: 0.1, default: 2 }
	];
	function themeSettings(theme) {
	  return theme && typeof theme === "object" && !Array.isArray(theme) ?  (theme) : {}
	}
	function rampValue(setting, value) {
	  const clamped = Math.min(setting.max, Math.max(setting.min, value));
	  const number = String(Number(clamped.toFixed(4)));
	  return `${number}${setting.unit}`
	}
	function typographyVariables(theme) {
	  const settings = themeSettings(theme);
	  const pairs = [];
	  for (const setting of rampSettings) {
	    const raw = settings[setting.key];
	    const value = typeof raw === "number" ? raw : Number(raw);
	    if (raw === undefined || raw === null || raw === "" || !Number.isFinite(value)) continue
	    pairs.push([setting.variable, rampValue(setting, value)]);
	  }
	  return pairs
	}

	const fallbackColors = ["#5119ff", "#00edc6"];
	const schemeSettings = [
	  { key: "darkest-shade", option: "minLightness", default: 0.3 },
	  { key: "lightest-shade", option: "maxLightness", default: 0.99 },
	  { key: "min-saturation", option: "minChroma", default: 0.2 },
	  { key: "contrast", option: "contrast", default: 0 }
	];

	var root$3 = from_html(`<option disabled=""></option>`);
	var root_1$3 = from_html(`<option> </option>`);
	var root_2$3 = from_html(`<input type="color" class="svelte-p80kmo"/>`);
	var root_3$2 = from_html(`<button type="button" class="vowel-button icon-only vowel-row-remove danger" aria-label="Use Vowel's colors" title="Use Vowel's colors"></button>`);
	var root_4$2 = from_html(`<button type="button" class="vowel-button icon-only vowel-row-remove danger" title="Reset"></button>`);
	var root_5$2 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name"> </span> <div class="vowel-row-value svelte-p80kmo"><input type="range"/> <output class="svelte-p80kmo"> </output> <!></div></div>`);
	var root_6$2 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name">Name</span> <div class="vowel-row-value svelte-p80kmo"><select class="vowel-field" aria-label="Theme name"><!><!></select></div></div> <div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name">Colors</span> <div class="vowel-row-value svelte-p80kmo"><!> <span class="spacer svelte-p80kmo"></span> <!></div></div> <!>`, 1);

	const $$css$2 = {
		hash: 'svelte-p80kmo',
		code: 'input[type="color"].svelte-p80kmo {inline-size:2.5em;block-size:2em;padding:0.15em;background:none;border:1px solid color-mix(in oklab, currentColor 18%, transparent);border-radius:var(--borderradius-tight, 0.25em);cursor:pointer;}input[type="range"].svelte-p80kmo {flex:1;min-inline-size:0;accent-color:var(--color-link-body, LinkText);\n\n    /* Unset: at 0, grey, with no value beside it. */&.unset {filter:grayscale(1);opacity:0.45;}}.spacer.svelte-p80kmo {flex:1;}output.svelte-p80kmo {min-inline-size:4em;font-variant-numeric:tabular-nums;text-align:end;}\n\n  /* The trash can keeps its place, so the sliders don\'t change width. */.vowel-row-value.svelte-p80kmo:not(:has(.vowel-row-remove))::after {content:"";flex:none;inline-size:2em;}'
	};

	function ThemeRows($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$2);

		// A settings.md's `theme`, as rows in its box: its name, its two
		// colors, the scheme's four numbers and the headings' ramps. Written
		// as a name alone while that is all it sets, else as a mapping.
		// `fallback` is the name an unset theme has, the root's; a folder's is
		// its parent's, unknown here, so its menu starts empty.
		let readonly = prop($$props, 'readonly', 3, false);

		const theme = user_derived(() => $$props.value && typeof $$props.value === "object" && !Array.isArray($$props.value)
			? $$props.value
			: typeof $$props.value === "string" ? { name: $$props.value } : {});

		const colors = user_derived(() => [0, 1].map((index) => get$1(theme).colors?.[index] ?? fallbackColors[index]));

		const SLIDERS = [
			...schemeSettings.map((setting) => ({
				key: setting.key,
				min: 0,
				max: 1,
				step: 0.01,
				unit: "",
				default: setting.default
			})),
			...rampSettings
		];

		function set(key, next) {
			const { [key]: _, ...rest } = get$1(theme);
			const changed = next === undefined ? rest : { ...rest, [key]: next };
			const keys = Object.keys(changed);

			if (!keys.length) return $$props.onchange(undefined);

			$$props.onchange(keys.length === 1 && keys[0] === "name" ? changed.name : changed);
		}

		/** Both seeds are written together: colorhorse takes a pair. */
		function setColor(index, color) {
			set("colors", get$1(colors).map((current, position) => position === index ? color : current));
		}

		var fragment = root_6$2();
		var div = first_child(fragment);
		var span = child(div);

		html(span, () => ICONS.select, true);

		var div_1 = sibling(span, 4);
		var select = child(div_1);
		var node = child(select);

		{
			var consequent = ($$anchor) => {
				var option = root$3();

				option.value = option.__value = '';
				append($$anchor, option);
			};

			if_block(node, ($$render) => {
				if (!get$1(theme).name && !$$props.fallback) $$render(consequent);
			});
		}

		var node_1 = sibling(node);

		each(
			node_1,
			17,
			() => [
				...new Set([...THEMES, ...get$1(theme).name ? [get$1(theme).name] : []])
			],
			index,
			($$anchor, name) => {
				var option_1 = root_1$3();
				var text = only_child(option_1, true);
				var option_1_value = {};

				template_effect(() => {
					set_text(text, get$1(name));

					if (option_1_value !== (option_1_value = get$1(name))) {
						option_1.value = (option_1.__value = option_1_value) ?? '';
					}
				});

				append($$anchor, option_1);
			}
		);

		var select_value;

		init_select(select);

		var div_2 = sibling(div, 2);
		var span_1 = child(div_2);

		html(span_1, () => ICONS.color, true);

		var div_3 = sibling(span_1, 4);
		var node_2 = child(div_3);

		each(node_2, 17, () => get$1(colors), index, ($$anchor, color, index) => {
			var input = root_2$3();
			set_attribute(input, 'aria-label', `Color ${index + 1}`);

			template_effect(() => {
				set_value(input, get$1(color));
				input.disabled = readonly();
			});

			delegated('input', input, (event) => setColor(index, event.currentTarget.value));
			append($$anchor, input);
		});

		var node_3 = sibling(node_2, 4);

		{
			var consequent_1 = ($$anchor) => {
				var button = root_3$2();

				html(button, () => ICONS.trash, true);
				delegated('click', button, () => set("colors", undefined));
				append($$anchor, button);
			};

			if_block(node_3, ($$render) => {
				if (get$1(theme).colors && !readonly()) $$render(consequent_1);
			});
		}

		var node_4 = sibling(div_2, 2);

		each(node_4, 17, () => SLIDERS, (setting) => setting.key, ($$anchor, setting) => {
			const unset = user_derived(() => get$1(theme)[get$1(setting).key] === undefined);
			var div_4 = root_5$2();
			var span_2 = child(div_4);

			html(span_2, () => ICONS.slider, true);

			var span_3 = sibling(span_2, 2);
			var text_1 = only_child(span_3, true);
			var div_5 = sibling(span_3, 2);
			var input_1 = child(div_5);

			let classes;
			var output = sibling(input_1, 2);
			var text_2 = only_child(output, true);
			var node_5 = sibling(output, 2);

			{
				var consequent_2 = ($$anchor) => {
					var button_1 = root_4$2();

					html(button_1, () => ICONS.trash, true);
					template_effect(($0) => set_attribute(button_1, 'aria-label', `Reset ${$0 ?? ''}`), [() => labelFor(get$1(setting).key)]);
					delegated('click', button_1, () => set(get$1(setting).key, undefined));
					append($$anchor, button_1);
				};

				if_block(node_5, ($$render) => {
					if (!get$1(unset) && !readonly()) $$render(consequent_2);
				});
			}

			template_effect(
				($0, $1, $2) => {
					set_text(text_1, $0);
					set_attribute(input_1, 'min', get$1(setting).min);
					set_attribute(input_1, 'max', get$1(setting).max);
					set_attribute(input_1, 'step', get$1(setting).step);
					set_value(input_1, $1);
					input_1.disabled = readonly();
					set_attribute(input_1, 'aria-label', $2);
					classes = set_class(input_1, 1, 'svelte-p80kmo', null, classes, { unset: get$1(unset) });

					set_text(text_2, get$1(unset)
						? ""
						: `${get$1(theme)[get$1(setting).key]}${get$1(setting).unit}`);
				},
				[
					() => labelFor(get$1(setting).key),
					() => get$1(unset) ? 0 : Number(get$1(theme)[get$1(setting).key]),
					() => labelFor(get$1(setting).key)
				]
			);

			delegated('input', input_1, (event) => set(get$1(setting).key, Number(event.currentTarget.value)));
			append($$anchor, div_4);
		});

		template_effect(() => {
			select.disabled = readonly();

			if (select_value !== (select_value = get$1(theme).name ?? $$props.fallback ?? "")) {
				(
					select.value = (select.__value = select_value) ?? '',
					select_option(select, select_value)
				);
			}
		});

		delegated('change', select, (event) => set("name", event.currentTarget.value));
		append($$anchor, fragment);
		pop();
	}

	delegate(['change', 'input', 'click']);

	var root$2 = from_html(`<button type="button" class="vowel-button icon-only vowel-row-remove danger"></button>`);
	var root_1$2 = from_html(`<div class="vowel-row vowel-row-tab"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name"> </span></div>`);
	var root_2$2 = from_html(`<!> <!>`, 1);
	var root_3$1 = from_html(`<!> <div class="vowel-box"><!></div> <!>`, 1);
	var root_4$1 = from_html(`<button type="button" class="vowel-button icon-only vowel-item-remove danger"></button>`);
	var root_5$1 = from_html(`<div class="vowel-item"><!> <!></div>`);
	var root_6$1 = from_html(`<button type="button" class="vowel-button vowel-grey vowel-row-new"><span class="vowel-row-icon"></span><span class="vowel-row-name">New item</span></button>`);
	var root_7$1 = from_html(`<!> <div class="vowel-box vowel-items"><!> <!></div>`, 1);
	var root_8$1 = from_html(`<p class="vowel-row-description vowel-grey"> </p>`);
	var root_9$1 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name"> </span> <div class="vowel-row-value"><!> <!></div> <!> <!></div>`);

	function PropertyRow_1($$anchor, $$props) {
		push($$props, true);

		const // One property as a row of the form's grid (chrome.js, .vowel-rows):
		// its kind's icon, its name, its value and, in the gutter, a trash can
		// that removes it, shown on hover. An object is its rows in a box,
		// under its name as the box's tab; a list of objects is one box, its
		// items apart by a hairline. Inside a box, which has no gutter, the
		// trash can ends its row's value; an item's is in the gutter beside it.
		//
		// `spec` is the property as properties.js describes it, if Vowel
		// reads it, with an object's own keys as its `properties`; `onremove`
		// is null where the row can't be removed. With `inherits`, an unset
		// value is the parent folder's, which the panel doesn't know, so the
		// theme shows no name rather than Vowel's.
		// Vowel's own value stands in for an unset one where a field can show
		// it: a checkbox, a menu, a number.
		/** An object's value with one key changed, or removed (`undefined`). */
		/** An object's keys: those Vowel reads first, then its own. */
		/** A new item of a list of objects has the first item's keys, empty. */
		trash = ($$anchor, text = noop, onclick = noop) => {
			var fragment = comment();
			var node = first_child(fragment);

			{
				var consequent = ($$anchor) => {
					var button = root$2();

					html(button, () => ICONS.trash, true);

					template_effect(() => {
						set_attribute(button, 'aria-label', text());
						set_attribute(button, 'title', text());
					});

					delegated('click', button, function (...$$args) {
						onclick()?.apply(this, $$args);
					});

					append($$anchor, button);
				};

				if_block(node, ($$render) => {
					if (onclick() && !readonly()) $$render(consequent);
				});
			}

			append($$anchor, fragment);
		};

		const tab = ($$anchor) => {
			var div = root_1$2();
			var span = child(div);

			html(span, () => ICONS[get$1(icon)], true);

			var span_1 = sibling(span, 2);
			var text_1 = only_child(span_1, true);

			template_effect(() => {
				set_attribute(span_1, 'title', $$props.name);
				set_text(text_1, get$1(label));
			});

			append($$anchor, div);
		};

		const rows = ($$anchor, object = noop, change = noop) => {
			var fragment_1 = root_2$2();
			var node_1 = first_child(fragment_1);

			each(node_1, 16, () => keysOf(object()), (key) => key, ($$anchor, key) => {
				{
					let $0 = user_derived(() => object()?.[key]);
					let $1 = user_derived(() => get$1(specs).find((item) => item.key === key) ?? null);

					let $2 = user_derived(() => object() && key in object()
						? () => change()(withEntry(object(), key, undefined))
						: null);

					PropertyRow_1($$anchor, {
						get name() {
							return key;
						},

						get value() {
							return get$1($0);
						},

						get spec() {
							return get$1($1);
						},
						nested: true,
						get readonly() {
							return readonly();
						},
						onchange: (next) => change()(withEntry(object(), key, get$1(specs).some((item) => item.key === key) && (next === "" || next === null) ? undefined : next)),
						get onremove() {
							return get$1($2);
						}
					});
				}
			});

			var node_2 = sibling(node_1, 2);

			{
				var consequent_1 = ($$anchor) => {
					{
						let $0 = user_derived(() => keysOf(object()));

						NewProperty($$anchor, {
							get taken() {
								return get$1($0);
							},
							onadd: (key) => change()(withEntry(object(), key, ""))
						});
					}
				};

				if_block(node_2, ($$render) => {
					if (!readonly()) $$render(consequent_1);
				});
			}

			append($$anchor, fragment_1);
		};

		let spec = prop($$props, 'spec', 3, null),
			nested = prop($$props, 'nested', 3, false),
			inherits = prop($$props, 'inherits', 3, false),
			readonly = prop($$props, 'readonly', 3, false),
			onremove = prop($$props, 'onremove', 3, null);

		const fallback = user_derived(() => spec()?.fallback);
		const shape = user_derived(() => spec()?.kind ?? kindOf($$props.value ?? get$1(fallback), $$props.name));
		const icon = user_derived(() => iconFor($$props.name, get$1(shape)));
		const label = user_derived(() => labelFor($$props.name));
		const shown = user_derived(() => $$props.value === undefined && ["boolean", "select", "number"].includes(get$1(shape)) ? get$1(fallback) : $$props.value);
		const items = user_derived(() => Array.isArray($$props.value) ? $$props.value : []);
		const specs = user_derived(() => spec()?.properties ?? []);

		function withEntry(object, key, next) {
			const { [key]: _, ...rest } = object ?? {};

			if (next === undefined) return Object.keys(rest).length ? rest : undefined;

			return { ...rest, [key]: next };
		}

		/** An object's keys: those Vowel reads first, then its own. */
		function keysOf(object) {
			return [
				...get$1(specs).map((item) => item.key),
				...Object.keys(object ?? {})
			].filter((key, index, list) => list.indexOf(key) === index);
		}

		/** A new item of a list of objects has the first item's keys, empty. */
		function addItem() {
			const keys = get$1(specs).length
				? get$1(specs).map((item) => item.key)
				: Object.keys(get$1(items)[0] ?? { label: "", url: "" });

			$$props.onchange([
				...get$1(items),
				Object.fromEntries(keys.map((key) => [key, ""]))
			]);
		}

		var fragment_4 = comment();
		var node_3 = first_child(fragment_4);

		{
			var consequent_3 = ($$anchor) => {
				var fragment_5 = root_3$1();
				var node_4 = first_child(fragment_5);

				tab(node_4);

				var div_1 = sibling(node_4, 2);
				var node_5 = child(div_1);

				rows(node_5, () => $$props.value, () => $$props.onchange);

				var node_6 = sibling(div_1, 2);

				{
					var consequent_2 = ($$anchor) => {
						trash($$anchor, () => `Remove ${get$1(label)}`, onremove);
					};

					if_block(node_6, ($$render) => {
						if (!nested()) $$render(consequent_2);
					});
				}

				append($$anchor, fragment_5);
			};

			var consequent_5 = ($$anchor) => {
				var fragment_7 = root_3$1();
				var node_7 = first_child(fragment_7);

				tab(node_7);

				var div_2 = sibling(node_7, 2);
				var node_8 = child(div_2);

				{
					let $0 = user_derived(() => inherits() ? undefined : get$1(fallback));

					ThemeRows(node_8, {
						get value() {
							return $$props.value;
						},

						get fallback() {
							return get$1($0);
						},

						get readonly() {
							return readonly();
						},

						get onchange() {
							return $$props.onchange;
						}
					});
				}

				var node_9 = sibling(div_2, 2);

				{
					var consequent_4 = ($$anchor) => {
						trash($$anchor, () => `Remove ${get$1(label)}`, onremove);
					};

					if_block(node_9, ($$render) => {
						if (!nested()) $$render(consequent_4);
					});
				}

				append($$anchor, fragment_7);
			};

			var consequent_8 = ($$anchor) => {
				var fragment_9 = root_7$1();
				var node_10 = first_child(fragment_9);

				tab(node_10);

				var div_3 = sibling(node_10, 2);
				var node_11 = child(div_3);

				each(node_11, 17, () => get$1(items), index, ($$anchor, item, index) => {
					var div_4 = root_5$1();
					var node_12 = child(div_4);

					rows(node_12, () => get$1(item), () => (next) => $$props.onchange(get$1(items).map((current, position) => position === index ? next ?? {} : current)));

					var node_13 = sibling(node_12, 2);

					{
						var consequent_6 = ($$anchor) => {
							var button_1 = root_4$1();

							html(button_1, () => ICONS.trash, true);

							template_effect(() => {
								set_attribute(button_1, 'aria-label', `Remove ${get$1(label) ?? ''} ${index + 1}`);
								set_attribute(button_1, 'title', `Remove ${get$1(label) ?? ''} ${index + 1}`);
							});

							delegated('click', button_1, () => $$props.onchange(get$1(items).filter((_, position) => position !== index)));
							append($$anchor, button_1);
						};

						if_block(node_13, ($$render) => {
							if (!readonly()) $$render(consequent_6);
						});
					}
					append($$anchor, div_4);
				});

				var node_14 = sibling(node_11, 2);

				{
					var consequent_7 = ($$anchor) => {
						var button_2 = root_6$1();
						var span_2 = child(button_2);

						html(span_2, () => ICONS.plus, true);
						delegated('click', button_2, addItem);
						append($$anchor, button_2);
					};

					if_block(node_14, ($$render) => {
						if (!readonly()) $$render(consequent_7);
					});
				}
				append($$anchor, fragment_9);
			};

			var alternate = ($$anchor) => {
				var div_5 = root_9$1();
				var span_3 = child(div_5);

				html(span_3, () => ICONS[get$1(icon)], true);

				var span_4 = sibling(span_3, 2);
				var text_2 = only_child(span_4, true);
				var div_6 = sibling(span_4, 2);
				var node_15 = child(div_6);

				{
					let $0 = user_derived(() => !spec());
					let $1 = user_derived(() => spec()?.options ?? []);
					let $2 = user_derived(() => get$1(fallback) === undefined ? "Empty" : String(get$1(fallback)));

					ValueField(node_15, {
						get value() {
							return get$1(shown);
						},

						get shape() {
							return get$1(shape);
						},

						get infer() {
							return get$1($0);
						},

						get options() {
							return get$1($1);
						},

						get placeholder() {
							return get$1($2);
						},

						get label() {
							return get$1(label);
						},

						get readonly() {
							return readonly();
						},

						get onchange() {
							return $$props.onchange;
						}
					});
				}

				var node_16 = sibling(node_15, 2);

				{
					var consequent_9 = ($$anchor) => {
						trash($$anchor, () => `Remove ${get$1(label)}`, onremove);
					};

					if_block(node_16, ($$render) => {
						if (nested()) $$render(consequent_9);
					});
				}

				var node_17 = sibling(div_6, 2);

				{
					var consequent_10 = ($$anchor) => {
						trash($$anchor, () => `Remove ${get$1(label)}`, onremove);
					};

					if_block(node_17, ($$render) => {
						if (!nested()) $$render(consequent_10);
					});
				}

				var node_18 = sibling(node_17, 2);

				{
					var consequent_11 = ($$anchor) => {
						var p = root_8$1();
						var text_3 = only_child(p, true);

						template_effect(() => set_text(text_3, spec().description));
						append($$anchor, p);
					};

					if_block(node_18, ($$render) => {
						if (spec()?.description) $$render(consequent_11);
					});
				}

				template_effect(() => {
					set_attribute(span_4, 'title', $$props.name);
					set_text(text_2, get$1(label));
				});

				append($$anchor, div_5);
			};

			if_block(node_3, ($$render) => {
				if (get$1(shape) === "object") $$render(consequent_3); else if (get$1(shape) === "theme") $$render(consequent_5, 1); else if (get$1(shape) === "objects") $$render(consequent_8, 2); else $$render(alternate, -1);
			});
		}

		append($$anchor, fragment_4);
		pop();
	}

	delegate(['click']);

	var root$1 = from_html(`<div class="vowel-rows"><!> <!></div>`);

	function PropertyTable($$anchor, $$props) {
		push($$props, true);

		// A frontmatter's keys as rows of the form's grid: `data` is the file's
		// frontmatter, and `edits` collects what changed ({set, unset}), which
		// a save merges into the YAML key by key (plugins/editor/source.js), so
		// comments and key order survive. `properties` are the keys Vowel reads
		// (properties.js).
		//
		// With `all`, every one of them has a row, set or not, and a key is
		// written only when it is given a value: emptied, it is taken out of
		// the file, unless the file has it empty already (`domain:`).
		//
		// With `inherits` (a folder's settings.md), a key that isn't set is
		// the parent folder's, not Vowel's fallback, so any value given is
		// written: a folder under a docs site could not be set to `blog`, the
		// theme's fallback, since that value counted as unset.
		let edits = prop($$props, 'edits', 15),
			properties = prop($$props, 'properties', 19, () => []),
			include = prop($$props, 'include', 3, () => true),
			all = prop($$props, 'all', 3, false),
			inherits = prop($$props, 'inherits', 3, false),
			readonly = prop($$props, 'readonly', 3, false);

		const specFor = (key) => properties().find((item) => item.key === key) ?? null;

		const value = (key) => key in edits().set
			? edits().set[key]
			: edits().unset.includes(key) ? undefined : $$props.data[key];

		const has = (key) => key in $$props.data && !edits().unset.includes(key) || key in edits().set;

		// Keys added in this session stay, even empty, until removed.
		let added = state(proxy([]));

		// Objects, and lists of objects or of lists, come after everything
		// else, each group in the order it had (per Sam, Dec 11). A list of
		// values stays in its place.
		const STRUCTURED = new Set(["object", "objects", "theme"]);

		const structured = (key) => STRUCTURED.has(specFor(key)?.kind ?? kindOf(value(key) ?? specFor(key)?.fallback, key));

		const listed = user_derived(() => [
			...all() ? properties().map((item) => item.key) : [],
			...Object.keys($$props.data).filter((key) => !edits().unset.includes(key)),
			...Object.keys(edits().set),
			...get$1(added)
		].filter((key, index, list) => list.indexOf(key) === index && include()(key)));

		const keys = user_derived(() => [
			...get$1(listed).filter((key) => !structured(key)),
			...get$1(listed).filter(structured)
		]);

		function without(key) {
			const { [key]: _, ...rest } = edits().set;

			return rest;
		}

		function set$1(key, next) {
			const spec = specFor(key);
			const nothing = next === undefined || isEmpty(next) || !inherits() && spec && "fallback" in spec && next === spec.fallback;

			if (all() && spec && nothing && !get$1(added).includes(key)) {
				// Unset, or as the file has it: nothing to write.
				if (!(key in $$props.data) || $$props.data[key] === null) {
					edits({
						set: without(key),
						unset: edits().unset.filter((item) => item !== key)
					});

					return;
				}

				edits({
					set: without(key),
					unset: [...new Set([...edits().unset, key])]
				});

				return;
			}

			edits({
				set: { ...edits().set, [key]: next },
				unset: edits().unset.filter((item) => item !== key)
			});
		}

		function remove(key) {
			set(added, get$1(added).filter((item) => item !== key), true);

			edits({
				set: without(key),
				unset: key in $$props.data ? [...new Set([...edits().unset, key])] : edits().unset
			});
		}

		function add(key) {
			const spec = specFor(key);

			set(added, [...get$1(added), key], true);
			set$1(key, spec?.default ?? EMPTY[spec?.kind ?? "text"]?.() ?? "");
		}

		var div = root$1();
		var node = child(div);

		each(node, 16, () => get$1(keys), (key) => key, ($$anchor, key) => {
			{
				let $0 = user_derived(() => value(key));
				let $1 = user_derived(() => specFor(key));
				let $2 = user_derived(() => has(key) || get$1(added).includes(key) ? () => remove(key) : null);

				PropertyRow_1($$anchor, {
					get name() {
						return key;
					},

					get value() {
						return get$1($0);
					},

					get spec() {
						return get$1($1);
					},

					get inherits() {
						return inherits();
					},

					get readonly() {
						return readonly();
					},
					onchange: (next) => set$1(key, next),
					get onremove() {
						return get$1($2);
					}
				});
			}
		});

		var node_1 = sibling(node, 2);

		{
			var consequent = ($$anchor) => {
				{
					let $0 = user_derived(() => properties().filter((item) => include()(item.key)));

					NewProperty($$anchor, {
						get suggestions() {
							return get$1($0);
						},

						get taken() {
							return get$1(keys);
						},
						onadd: add
					});
				}
			};

			if_block(node_1, ($$render) => {
				if (!readonly()) $$render(consequent);
			});
		}
		append($$anchor, div);
		pop();
	}

	var root_1$1 = from_html(`<button type="button" role="tab" class="vowel-button svelte-vlncj6" aria-controls="vowel-tab-panel"> </button>`);
	var root_2$1 = from_html(`<p class="warning svelte-vlncj6"> </p>`);
	var root_3 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name"> </span> <div class="vowel-row-value"><span class="natural svelte-vlncj6"> </span></div></div>`);
	var root_4 = from_html(`<h3 class="svelte-vlncj6">Metadata in the text</h3> <div class="vowel-rows"></div>`, 1);
	var root_5 = from_html(`<p class="vowel-grey svelte-vlncj6">This page is in a secret folder.</p>`);
	var root_6 = from_html(`<p class="vowel-grey svelte-vlncj6">The homepage can't be secret.</p>`);
	var root_7 = from_html(`<div class="vowel-rows"><div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <label class="vowel-row-name" for="vowel-secret-key">Key</label> <div class="vowel-row-value"><input id="vowel-secret-key" class="vowel-field" type="text" placeholder="Empty" spellcheck="false"/></div></div></div>`);
	var root_8 = from_html(`<h3 class="svelte-vlncj6">Frontmatter</h3> <!> <!> <!> <h3 class="svelte-vlncj6">Secret</h3> <!>`, 1);
	var root_9 = from_html(`<p class="vowel-grey svelte-vlncj6"> </p>`);
	var root_10 = from_html(`<p class="vowel-grey svelte-vlncj6">Save to create <code> </code>.</p>`);
	var root_11 = from_html(`<!> <!> <!>`, 1);
	var root_12 = from_html(`<p class="vowel-grey svelte-vlncj6">Finding them…</p>`);
	var root_13 = from_html(`<p class="vowel-grey svelte-vlncj6">None.</p>`);
	var root_14 = from_html(`<div class="vowel-row"><span class="vowel-row-icon vowel-grey"></span> <span class="vowel-row-name"> </span> <div class="vowel-row-value"><a class="secret svelte-vlncj6"> </a></div></div>`);
	var root_15 = from_html(`<div class="vowel-rows"></div>`);
	var root_16 = from_html(`<h3 class="svelte-vlncj6">Secret pages</h3> <!>`, 1);
	var root_17 = from_html(`<!> <!>`, 1);
	var root_18 = from_html(`<dialog class="vowel-settings vowel-surface svelte-vlncj6" data-vowel-client="" aria-labelledby="vowel-settings-title"><div class="panel svelte-vlncj6"><div class="head svelte-vlncj6"><h2 id="vowel-settings-title" class="svelte-vlncj6">Settings</h2> <button type="button" class="vowel-button icon-only" aria-label="Close settings"></button></div> <div class="tabs svelte-vlncj6" role="tablist" aria-label="Settings for" tabindex="-1"></div> <div class="body svelte-vlncj6" id="vowel-tab-panel" role="tabpanel"><!></div> <div class="foot svelte-vlncj6"><span class="vowel-grey svelte-vlncj6"> </span> <button type="button" class="vowel-button">Cancel</button> <button type="button" class="vowel-button primary"> </button></div></div></dialog>`);

	const $$css$1 = {
		hash: 'svelte-vlncj6',
		code: '\n  /* Centered, with the page around it, over a light backdrop. */.vowel-settings.svelte-vlncj6 {box-sizing:border-box;inline-size:min(46em, 100vw - 2em);max-inline-size:none;block-size:min(48em, 100dvh - 2em);max-block-size:none;margin:auto;padding:0;overscroll-behavior:contain;&::backdrop {overflow:hidden;overscroll-behavior:contain;background:color-mix(in oklab, CanvasText 8%, transparent);}}.panel.svelte-vlncj6 {display:flex;flex-direction:column;block-size:100%;}.head.svelte-vlncj6,\n  .tabs.svelte-vlncj6,\n  .body.svelte-vlncj6,\n  .foot.svelte-vlncj6 {padding-inline:1.25em;}.head.svelte-vlncj6 {display:flex;justify-content:space-between;align-items:center;padding-block:0.75em 0.25em;}h2.svelte-vlncj6,\n  h3.svelte-vlncj6 {display:flex;gap:0.4em;align-items:center;margin:0;font:inherit;font-weight:bolder;}.tabs.svelte-vlncj6 {display:flex;gap:0.25em;border-block-end:1px solid color-mix(in oklab, currentColor 12%, transparent);}.tabs.svelte-vlncj6 .vowel-button:where(.svelte-vlncj6) {border-radius:0;border-block-end:2px solid transparent;color:color-mix(in oklab, currentColor 55%, transparent);&[aria-selected=true] {color:inherit;border-block-end-color:currentColor;}}.body.svelte-vlncj6 {display:grid;align-content:start;gap:0.75em;scrollbar-gutter:stable;flex:1;padding-block:1em;overflow-y:auto;}.body.svelte-vlncj6 p:where(.svelte-vlncj6) {margin:0;}\n\n  /* A heading is the space above it and its line. */h3.svelte-vlncj6:not(:first-child) {margin-block-start:1.25em;}.natural.svelte-vlncj6 {overflow-wrap:anywhere;}.secret.svelte-vlncj6 {overflow:hidden;color:inherit;font-family:var(--fontfamily-monospace, ui-monospace, monospace);font-size:0.875em;white-space:nowrap;text-overflow:ellipsis;}.warning.svelte-vlncj6 {padding:0.5em 0.75em;background:color-mix(in oklab, var(--color-icon-alert-danger, #c4554d) 12%, transparent);border-radius:var(--borderradius-tight, 0.25em);}.foot.svelte-vlncj6 {display:flex;gap:0.5em;align-items:center;padding-block:0.75em;border-block-start:1px solid color-mix(in oklab, currentColor 12%, transparent);&>span:where(.svelte-vlncj6) {flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}}'
	};

	function SettingsModal($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css$1);

		// Settings, in one modal: this page's frontmatter (the same edits as
		// the page's own, saved with it), whether it is secret, the folder's
		// settings.md, and the site's, with its theme and its secret pages.
		// The backdrop is light, so a typography change shows on the page as
		// it is made.
		let initial = prop($$props, 'initial', 3, "page");

		const folder = pageFolder();

		const tabs = [
			...app.path ? [{ id: "page", label: "Page" }] : [],
			...folder
				? [
					{ id: "folder", label: "Folder", path: `${folder}/settings.md` }
				]
				: [],
			{ id: "site", label: "Site", path: "settings.md" }
		];

		let tab = state(proxy(tabs.find((item) => item.id === initial()) ?? tabs[0]));

		// Each settings file as it was read, and what has changed in it.
		const files = proxy({});

		let busy = state(false);

		async function load(path) {
			const opened = await command("editor-open", { path });

			files[path] = {
				missing: Boolean(opened.missing),
				hash: opened.missing ? null : opened.hash,
				data: opened.missing ? {} : opened.frontmatter.data ?? {},
				error: opened.missing ? null : opened.frontmatter.error,
				edits: { set: {}, unset: [] }
			};
		}

		user_effect(() => {
			for (const path of new Set(tabs.map((item) => item.path).filter(Boolean))) {
				load(path).catch((error) => toast(error.message, "error"));
			}
		});

		// A page is secret by its file's name (`Plans##blue-whale.md`), and
		// the key is the part after the ##. Changing it renames the file.
		const segments = (app.path ?? "").replace(/\.md$/, "").split("/");

		const ownKey = segments.at(-1).includes("##") ? segments.at(-1).split("##")[1] : "";
		const inheritedSecret = segments.slice(0, -1).some((segment) => segment.includes("##"));
		let secretKey = state(proxy(ownKey));
		let urlAfterRename = null;
		const secretChanged = user_derived(() => get$1(secretKey).trim() !== ownKey);

		// What the text of the page says of itself (a date line, an image, a
		// description over a rule): its metadata, besides the frontmatter.
		const NATURAL_ICONS = { date: "date", image: "image", description: "long" };

		const naturalEntries = user_derived(() => app.natural.filter((entry) => entry.natural !== "end" && !entry.deleted));
		let secretPages = state(null);

		user_effect(() => {
			command("editor-secrets", {}).then((result) => set(secretPages, result.pages, true)).catch(() => set(secretPages, [], true));
		});

		// The page's own frontmatter is edited with the page, and saved with it.
		const pageDirty = user_derived(() => Object.keys(app.edits.set).length > 0 || app.edits.unset.length > 0);

		const dirtyFiles = user_derived(() => Object.entries(files).filter(([, file]) => Object.keys(file.edits.set).length || file.edits.unset.length));

		async function save$1() {
			set(busy, true);

			if (get$1(pageDirty) && !get$1(secretChanged)) await save();

			if (get$1(secretChanged)) {
				if (dirtyState()) await save();

				const result = await command("editor-secret", { path: app.path, key: get$1(secretKey).trim() }).catch((error) => ({ error: "failed", message: error.message }));

				if (result.error) {
					set(busy, false);
					toast(result.message, "error");

					return;
				}

				toast(get$1(secretKey).trim()
					? `${result.path} is secret now, at ${result.url}.`
					: `${result.path} is public again.`);

				urlAfterRename = result.url;
				app.paused = true;
			}

			for (const [path, file] of get$1(dirtyFiles)) {
				const result = await command("editor-save", {
					path,
					hash: file.hash,
					base: [],
					blocks: [],
					properties: snapshot(file.edits)
				}).catch((error) => ({ error: "failed", message: error.message }));

				if (result.error) {
					set(busy, false);
					toast(result.message, "error");

					return;
				}

				toast(file.missing
					? `Created ${path}. The site is rebuilding.`
					: `Saved ${path}. The site is rebuilding.`);

				await load(path);
			}

			set(busy, false);
			keepPreview = true;

			if (get$1(secretChanged)) return goWhenBuilt(urlAfterRename);

			$$props.onclose();
		}

		function close() {
			if ((get$1(dirtyFiles).length || get$1(secretChanged)) && !confirm("Close the settings without saving them?")) return;

			$$props.onclose();
		}

		// Typography previews on the page as it changes: TypographyStyles.css
		// computes every heading from these variables. Colors are generated on
		// the server, so they show once saved. Closed without saving, the
		// page's own values come back.
		function themeOf(file) {
			const value = "theme" in file.edits.set
				? file.edits.set.theme
				: file.edits.unset.includes("theme") ? undefined : file.data.theme;

			return value && typeof value === "object" && !Array.isArray(value) ? value : {};
		}

		const previewFile = user_derived(() => get$1(tab).id === "page" ? null : files[get$1(tab).path]);
		let keepPreview = false;

		user_effect(() => {
			if (!get$1(previewFile)) return;

			const root = document.documentElement;
			const preview = typographyVariables(themeOf(get$1(previewFile)));
			const set = new Set(preview.map(([name]) => name));

			for (const { variable } of rampSettings) {
				if (!set.has(variable)) root.style.removeProperty(variable);
			}

			for (const [name, value] of preview) root.style.setProperty(name, value);
		});

		user_effect(() => () => {
			if (keepPreview) return;

			for (const { variable } of rampSettings) document.documentElement.style.removeProperty(variable);
		});

		/**
		 * The tabs' keys: the arrows, Home and End choose the next tab and
		 * move to it, and Tab goes on to the tab's panel.
		 */
		function ontabkey(event) {
			const at = tabs.findIndex((item) => item.id === get$1(tab).id);
			const back = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft";

			const steps = {
				[back]: at - 1,
				[back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"]: at + 1,
				Home: 0,
				End: tabs.length - 1
			};

			if (!(event.key in steps)) return;

			event.preventDefault();
			set(tab, tabs[(steps[event.key] + tabs.length) % tabs.length], true);
			event.currentTarget.querySelector(`#vowel-tab-${get$1(tab).id}`)?.focus();
		}

		function showModal(element) {
			element.showModal();

			return () => element.close();
		}

		var dialog = root_18();

		autofocus(dialog, true);

		var div = child(dialog);
		var div_1 = child(div);
		var button = sibling(child(div_1), 2);

		html(button, () => ICONS.close, true);

		var div_2 = sibling(div_1, 2);

		each(div_2, 21, () => tabs, index, ($$anchor, item) => {
			var button_1 = root_1$1();
			var text = only_child(button_1, true);

			template_effect(() => {
				set_attribute(button_1, 'id', `vowel-tab-${get$1(item).id ?? ''}`);
				set_attribute(button_1, 'aria-selected', get$1(tab).id === get$1(item).id);
				set_attribute(button_1, 'tabindex', get$1(tab).id === get$1(item).id ? 0 : -1);
				set_text(text, get$1(item).label);
			});

			delegated('click', button_1, () => set(tab, get$1(item), true));
			append($$anchor, button_1);
		});

		var div_3 = sibling(div_2, 2);
		var node = child(div_3);

		{
			var consequent_4 = ($$anchor) => {
				var fragment = root_8();
				var node_1 = sibling(first_child(fragment), 2);

				{
					var consequent = ($$anchor) => {
						var p = root_2$1();
						var text_1 = only_child(p);

						template_effect(() => set_text(text_1, `This page's frontmatter isn't valid YAML: ${app.yamlError ?? ''}`));
						append($$anchor, p);
					};

					if_block(node_1, ($$render) => {
						if (app.yamlError) $$render(consequent);
					});
				}

				var node_2 = sibling(node_1, 2);

				{
					let $0 = user_derived(() => Boolean(app.yamlError));

					PropertyTable(node_2, {
						get data() {
							return app.data;
						},

						get properties() {
							return PAGE_PROPERTIES;
						},
						include: (key) => key !== "title",
						get readonly() {
							return get$1($0);
						},

						get edits() {
							return app.edits;
						},

						set edits($$value) {
							app.edits = $$value;
						}
					});
				}

				var node_3 = sibling(node_2, 2);

				{
					var consequent_1 = ($$anchor) => {
						var fragment_1 = root_4();
						var div_4 = sibling(first_child(fragment_1), 2);

						each(div_4, 21, () => get$1(naturalEntries), (entry) => entry.key, ($$anchor, entry) => {
							var div_5 = root_3();
							var span = child(div_5);

							html(span, () => ICONS[NATURAL_ICONS[get$1(entry).natural] ?? "text"], true);

							var span_1 = sibling(span, 2);
							var text_2 = only_child(span_1, true);
							var div_6 = sibling(span_1, 2);
							var span_2 = child(div_6);
							var text_3 = only_child(span_2, true);

							template_effect(
								($0) => {
									set_text(text_2, $0);
									set_text(text_3, get$1(entry).markdown);
								},
								[() => labelFor(get$1(entry).natural)]
							);

							append($$anchor, div_5);
						});
						append($$anchor, fragment_1);
					};

					if_block(node_3, ($$render) => {
						if (get$1(naturalEntries).length) $$render(consequent_1);
					});
				}

				var node_4 = sibling(node_3, 4);

				{
					var consequent_2 = ($$anchor) => {
						var p_1 = root_5();

						append($$anchor, p_1);
					};

					var consequent_3 = ($$anchor) => {
						var p_2 = root_6();

						append($$anchor, p_2);
					};

					var alternate = ($$anchor) => {
						var div_7 = root_7();
						var div_8 = child(div_7);
						var span_3 = child(div_8);

						html(span_3, () => ICONS.lock, true);

						var div_9 = sibling(span_3, 4);
						var input = child(div_9);
						bind_value(input, () => get$1(secretKey), ($$value) => set(secretKey, $$value));
						append($$anchor, div_7);
					};

					if_block(node_4, ($$render) => {
						if (inheritedSecret) $$render(consequent_2); else if (app.path === "home.md") $$render(consequent_3, 1); else $$render(alternate, -1);
					});
				}

				append($$anchor, fragment);
			};

			var alternate_3 = ($$anchor) => {
				const file = user_derived(() => files[get$1(tab).path]);
				var fragment_2 = root_17();
				var node_5 = first_child(fragment_2);

				{
					var consequent_5 = ($$anchor) => {
						var p_3 = root_9();
						var text_4 = only_child(p_3);

						template_effect(() => set_text(text_4, `Reading ${get$1(tab).path ?? ''}…`));
						append($$anchor, p_3);
					};

					var alternate_1 = ($$anchor) => {
						var fragment_3 = root_11();
						var node_6 = first_child(fragment_3);

						{
							var consequent_6 = ($$anchor) => {
								var p_4 = root_10();
								var code = sibling(child(p_4));
								var text_5 = only_child(code, true);
								template_effect(() => set_text(text_5, get$1(tab).path));
								append($$anchor, p_4);
							};

							if_block(node_6, ($$render) => {
								if (get$1(file).missing) $$render(consequent_6);
							});
						}

						var node_7 = sibling(node_6, 2);

						{
							var consequent_7 = ($$anchor) => {
								var p_5 = root_2$1();
								var text_6 = only_child(p_5);

								template_effect(() => set_text(text_6, `${get$1(tab).path ?? ''} isn't valid YAML, so it can't be edited here: ${get$1(file).error ?? ''}`));
								append($$anchor, p_5);
							};

							if_block(node_7, ($$render) => {
								if (get$1(file).error) $$render(consequent_7);
							});
						}

						var node_8 = sibling(node_7, 2);

						{
							let $0 = user_derived(() => get$1(tab).id === "site"
								? SETTINGS_PROPERTIES
								: SETTINGS_PROPERTIES.filter((item) => !item.root));

							let $1 = user_derived(() => get$1(tab).id === "folder");
							let $2 = user_derived(() => Boolean(get$1(file).error));

							PropertyTable(node_8, {
								get data() {
									return get$1(file).data;
								},

								get properties() {
									return get$1($0);
								},
								all: true,
								get inherits() {
									return get$1($1);
								},

								get readonly() {
									return get$1($2);
								},

								get edits() {
									return files[get$1(tab).path].edits;
								},

								set edits($$value) {
									files[get$1(tab).path].edits = $$value;
								}
							});
						}

						append($$anchor, fragment_3);
					};

					if_block(node_5, ($$render) => {
						if (!get$1(file)) $$render(consequent_5); else $$render(alternate_1, -1);
					});
				}

				var node_9 = sibling(node_5, 2);

				{
					var consequent_10 = ($$anchor) => {
						var fragment_4 = root_16();
						var node_10 = sibling(first_child(fragment_4), 2);

						{
							var consequent_8 = ($$anchor) => {
								var p_6 = root_12();

								append($$anchor, p_6);
							};

							var consequent_9 = ($$anchor) => {
								var p_7 = root_13();

								append($$anchor, p_7);
							};

							var alternate_2 = ($$anchor) => {
								var div_10 = root_15();

								each(div_10, 21, () => get$1(secretPages), (page) => page.path, ($$anchor, page) => {
									var div_11 = root_14();
									var span_4 = child(div_11);

									html(span_4, () => ICONS.lock, true);

									var span_5 = sibling(span_4, 2);
									var text_7 = only_child(span_5, true);
									var div_12 = sibling(span_5, 2);
									var a = child(div_12);
									var text_8 = only_child(a, true);

									template_effect(
										($0) => {
											set_text(text_7, $0);
											set_attribute(a, 'href', get$1(page).url);
											set_text(text_8, get$1(page).url);
										},
										[() => get$1(page).name.replace(/\.md$/, "").split("##")[0]]
									);

									append($$anchor, div_11);
								});
								append($$anchor, div_10);
							};

							if_block(node_10, ($$render) => {
								if (get$1(secretPages) === null) $$render(consequent_8); else if (!get$1(secretPages).length) $$render(consequent_9, 1); else $$render(alternate_2, -1);
							});
						}

						append($$anchor, fragment_4);
					};

					if_block(node_9, ($$render) => {
						if (get$1(tab).id === "site") $$render(consequent_10);
					});
				}

				append($$anchor, fragment_2);
			};

			if_block(node, ($$render) => {
				if (get$1(tab).id === "page") $$render(consequent_4); else $$render(alternate_3, -1);
			});
		}

		var div_13 = sibling(div_3, 2);
		var span_6 = child(div_13);
		var text_9 = only_child(span_6, true);
		var button_2 = sibling(span_6, 2);
		var button_3 = sibling(button_2, 2);
		var text_10 = only_child(button_3, true);
		attach(dialog, () => showModal);

		template_effect(
			($0) => {
				set_attribute(div_3, 'aria-labelledby', `vowel-tab-${get$1(tab).id ?? ''}`);
				set_text(text_9, $0);
				button_3.disabled = !get$1(dirtyFiles).length && !get$1(secretChanged) && !get$1(pageDirty) || get$1(busy);
				set_text(text_10, get$1(busy) ? "Saving…" : "Save");
			},
			[
				() => get$1(pageDirty) || get$1(dirtyFiles).length
					? `Unsaved: ${[
					...get$1(pageDirty) ? [app.path] : [],
					...get$1(dirtyFiles).map(([path]) => path)
				].join(", ")}`
					: ""
			]
		);

		event('cancel', dialog, (event) => {
			event.preventDefault();
			close();
		});

		delegated('mousedown', dialog, (event) => {
			if (event.target === event.currentTarget) close();
		});

		delegated('click', button, close);
		delegated('keydown', div_2, ontabkey);
		delegated('click', button_2, close);
		delegated('click', button_3, save$1);
		append($$anchor, dialog);
		pop();
	}

	delegate(['mousedown', 'click', 'keydown']);

	var root = from_html(`<button type="button" class="vowel-button icon-only svelte-1t8grkz"></button>`);
	var root_1 = from_html(`<div class="vowel-reader-bar vowel-surface svelte-1t8grkz" data-vowel-client="" role="toolbar" aria-label="Mark the selection"></div>`);
	var root_2 = from_html(`<div class="vowel-reader-bar vowel-surface svelte-1t8grkz" data-vowel-client="" role="toolbar" aria-label="Mark"><button type="button" class="vowel-button icon-only svelte-1t8grkz"></button></div>`);

	const $$css = {
		hash: 'svelte-1t8grkz',
		code: '.vowel-reader-bar.svelte-1t8grkz {position:absolute;z-index:1600;display:flex;gap:1ch;padding:0.5em 1ch;translate:-50% calc(-100% - 0.5em);\n\n    /* Over the gap down to the text, and the line\'s spacing above the\n       mark, so the pointer can cross to it. */&::after {content:"";position:absolute;inset-inline:0;inset-block-start:100%;block-size:0.9em;}& .vowel-button:where(.svelte-1t8grkz) {gap:0.4em;border-radius:max(0px, calc(var(--borderradius-loose, 0.5em) - 0.25em));}& [aria-pressed=true]:where(.svelte-1t8grkz) {background:color-mix(in oklab, currentColor 12%, transparent);}}'
	};

	function Reader($$anchor, $$props) {
		push($$props, true);
		append_styles$1($$anchor, $$css);

		// Reading (per Sam, Dec 9 and 11): the page exactly as it is built,
		// with no editor in it. Over a selection in the page's content, a
		// small bar of the two marks a reader may make, strikethrough and
		// highlight; over one of those marks, a button to take it away. Each
		// is made in the file by the server (plugins/editor/marks.js), which
		// finds the selection's text in the markdown, and the page shows it
		// when it is rebuilt.
		const MARKS = [
			{
				type: "delete",
				icon: "strikethrough",
				name: "Strikethrough",
				title: "Strikethrough (⌘⇧X)",
				keys: "Meta+Shift+X",
				key: "x",
				elements: "del, s"
			},

			{
				type: "highlight",
				icon: "highlight",
				name: "Highlight",
				title: "Highlight (⌘⇧H)",
				keys: "Meta+Shift+H",
				key: "h",
				elements: "mark"
			}
		];

		const MARKED = MARKS.map((mark) => mark.elements).join(", ");
		const content = () => document.getElementById("content");

		/** The selection, if it is text in the page's content, outside code. */
		function selectedRange() {
			const selection = window.getSelection();

			if (!selection?.rangeCount || selection.isCollapsed) return null;

			const range = selection.getRangeAt(0);

			const inContent = (node) => {
				const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;

				return Boolean(element?.closest("#content") && !element.closest("pre, [data-vowel-client]"));
			};

			if (!inContent(range.startContainer) || !inContent(range.endContainer) || !range.toString().trim()) return null;

			return range;
		}

		/** The mark element a node is in, of one of the reader's kinds. */
		const markAround = (node) => (node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement)?.closest(`#content :is(${MARKED})`);

		let range = state(null);
		let hovered = state(null);
		let busy = state(false);

		// What each button would do: a mark the selection is in already is
		// taken away, as the server does. In it means a mark the selection
		// meets holds all of its text, wherever the range's ends are (a drag
		// can end at the edge of the node before).
		const pressed = user_derived(() => {
			if (!get$1(range)) return new Set();

			const text = get$1(range).toString().trim();
			const around = [...content().querySelectorAll(MARKED)].filter((element) => get$1(range).intersectsNode(element) && element.textContent.includes(text));

			return new Set(MARKS.filter((mark) => around.some((element) => element.matches(mark.elements))).map((mark) => mark.type));
		});

		user_effect(() => {
			const changed = () => set(range, selectedRange());

			const over = (event) => {
				if (event.target.closest?.(".vowel-reader-bar")) return;

				set(hovered, markAround(event.target) ?? null);
			};

			document.addEventListener("selectionchange", changed);
			document.addEventListener("pointerover", over);

			return () => {
				document.removeEventListener("selectionchange", changed);
				document.removeEventListener("pointerover", over);
			};
		});

		// Above the selection or the mark, in the page's coordinates, so it
		// scrolls with it. Recomputed when either changes.
		const position = user_derived(() => {
			const rect = get$1(range)
				? get$1(range).getBoundingClientRect()
				: get$1(hovered)?.getBoundingClientRect();

			if (!rect?.width) return null;

			return {
				top: rect.top + window.scrollY,
				left: rect.left + rect.width / 2 + window.scrollX
			};
		});

		/**
		 * The text a range holds, and some of what is before and after it in
		 * the content, which tells the server which of several the same it is.
		 * @param {Range} selected
		 */
		function described(selected) {
			const all = content();
			const before = document.createRange();

			before.setStart(all, 0);
			before.setEnd(selected.startContainer, selected.startOffset);

			const after = document.createRange();

			after.setStart(selected.endContainer, selected.endOffset);
			after.setEnd(all, all.childNodes.length);

			return {
				selected: selected.toString(),
				before: before.toString().slice(-80),
				after: after.toString().slice(0, 80)
			};
		}

		async function apply(type, target, remove = false) {
			if (get$1(busy) || !app.path) return;

			set(busy, true);
			app.status = "saving";

			const result = await command("editor-mark", { path: app.path, type, remove, ...described(target) }).catch((error) => ({ error: "failed", message: error.message }));

			set(busy, false);

			if (result.error) {
				app.status = "saved";
				toast(result.message, "warning");

				return;
			}

			app.status = "saved";
			app.savedAt = Date.now();
			window.getSelection()?.removeAllRanges();
			set(range, null);
			set(hovered, null);
		}

		function removeMark(element) {
			const mark = MARKS.find((each) => element.matches(each.elements));
			const whole = document.createRange();

			whole.selectNodeContents(element);
			apply(mark.type, whole, true);
		}

		function onkeydown(event) {
			if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || !get$1(range)) return;

			const mark = MARKS.find((each) => each.key === event.key.toLowerCase());

			if (!mark) return;

			event.preventDefault();
			apply(mark.type, get$1(range));
		}

		// A press keeps the selection; the buttons act on click.
		const keep = (event) => event.preventDefault();

		var fragment = comment();

		event('keydown', $window, onkeydown);

		var node_1 = first_child(fragment);

		{
			var consequent = ($$anchor) => {};

			var consequent_1 = ($$anchor) => {
				var div = root_1();

				each(div, 21, () => MARKS, index, ($$anchor, mark) => {
					var button = root();

					html(button, () => ICONS[get$1(mark).icon], true);

					template_effect(
						($0) => {
							set_attribute(button, 'title', get$1(mark).title);
							set_attribute(button, 'aria-label', get$1(mark).name);
							set_attribute(button, 'aria-keyshortcuts', get$1(mark).keys);
							set_attribute(button, 'aria-pressed', $0);
							button.disabled = get$1(busy);
						},
						[() => get$1(pressed).has(get$1(mark).type)]
					);

					delegated('mousedown', button, keep);
					delegated('click', button, () => apply(get$1(mark).type, get$1(range)));
					append($$anchor, button);
				});
				template_effect(() => set_style(div, `top: ${get$1(position).top ?? ''}px; left: ${get$1(position).left ?? ''}px`));
				append($$anchor, div);
			};

			var consequent_2 = ($$anchor) => {
				const name = user_derived(() => get$1(hovered).matches("mark") ? "Remove highlight" : "Remove strikethrough");
				var div_1 = root_2();
				var button_1 = child(div_1);

				html(button_1, () => ICONS.close, true);

				template_effect(() => {
					set_style(div_1, `top: ${get$1(position).top ?? ''}px; left: ${get$1(position).left ?? ''}px`);
					set_attribute(button_1, 'title', get$1(name));
					set_attribute(button_1, 'aria-label', get$1(name));
					button_1.disabled = get$1(busy);
				});

				delegated('mousedown', button_1, keep);
				delegated('click', button_1, () => removeMark(get$1(hovered)));
				append($$anchor, div_1);
			};

			if_block(node_1, ($$render) => {
				if (!app.path) $$render(consequent); else if (get$1(position) && get$1(range)) $$render(consequent_1, 1); else if (get$1(position) && get$1(hovered)) $$render(consequent_2, 2);
			});
		}

		append($$anchor, fragment);
		pop();
	}

	delegate(['mousedown', 'click']);

	openSocket();
	const content = document.getElementById("content");
	function mountHost(Component, props = {}, target = document.body) {
	  const host = document.createElement("div");
	  host.dataset.vowelClient = "";
	  host.style.display = "contents";
	  target.append(host);
	  return { host, component: mount(Component, { target: host, props }) }
	}
	let settings = null;
	function closeSettings() {
	  if (!settings) return
	  unmount(settings.component);
	  settings.host.remove();
	  settings = null;
	}
	function openSettings(initial = "page") {
	  if (settings) return
	  settings = mountHost(SettingsModal, { onclose: closeSettings, initial });
	}
	function focusFirstBlock() {
	  const session = app.session;
	  if (!session) return
	  const pageId = session.doc.document_id;
	  const blockPath = [pageId, "body", 0];
	  const path = textPathIn(blockPath, session.get(blockPath), id => session.get(id));
	  document.querySelector("main .svedit-canvas")?.focus();
	  const tr = session.tr;
	  caretAt(tr, path, 0, blockPath);
	  session.apply(tr);
	}
	function editTitle(heading) {
	  heading.contentEditable = "plaintext-only";
	  heading.spellcheck = true;
	  heading.dataset.placeholder = "Untitled";
	  heading.addEventListener("input", () => {
	    app.title.value = heading.textContent.replace(/\s+/g, " ").trim();
	  });
	  heading.addEventListener("keydown", event => {
	    if (event.key !== "Enter" || event.isComposing) return
	    event.preventDefault();
	    focusFirstBlock();
	  });
	}
	function roveToolbar(bar) {
	  bar.setAttribute("focusgroup", "toolbar wrap");
	  if ("focusGroup" in HTMLElement.prototype) return
	  const items = () => [...bar.querySelectorAll("button, input[role=switch]")].filter(button => !button.closest("[popover]"));
	  let current = null;
	  const settle = () => {
	    const all = items();
	    const active = current?.isConnected ? current : all[0];
	    for (const item of all) item.tabIndex = item === active ? 0 : -1;
	  };
	  bar.addEventListener("focusin", event => {
	    if (!items().includes(event.target)) return
	    current = event.target;
	    settle();
	  });
	  bar.addEventListener("keydown", event => {
	    if (event.target.closest("[popover]") || event.altKey || event.metaKey || event.ctrlKey) return
	    const all = items();
	    const at = all.indexOf(event.target);
	    if (at === -1) return
	    const back = getComputedStyle(bar).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
	    const next = { [back]: at - 1, [back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"]: at + 1, Home: 0, End: all.length - 1 };
	    if (!(event.key in next)) return
	    event.preventDefault();
	    all[(next[event.key] + all.length) % all.length].focus();
	  });
	  new MutationObserver(settle).observe(bar, { childList: true, subtree: true });
	  settle();
	}
	function restoreScroll() {
	  const scroll = sessionStorage.getItem("vowel-scroll");
	  sessionStorage.removeItem("vowel-scroll");
	  if (scroll) requestAnimationFrame(() => window.scrollTo(0, Number(scroll)));
	}
	async function start() {
	  const style = document.createElement("style");
	  style.dataset.vowelClient = "";
	  style.textContent = CHROME_CSS;
	  document.head.append(style);
	  listen();
	  mountHost(Dialogs);
	  const dock = document.createElement("div");
	  dock.className = "vowel-dock vowel-surface";
	  dock.setAttribute("role", "toolbar");
	  dock.setAttribute("aria-label", "Editor");
	  dock.dataset.vowelClient = "";
	  document.body.append(dock);
	  const reading = app.mode === "read";
	  document.documentElement.dataset.vowelMode = app.mode;
	  mount(PageMenu, { target: dock, props: { onsettings: () => openSettings() } });
	  mount(ModeToggle, { target: dock });
	  roveToolbar(dock);
	  window.addEventListener("vowel-open-settings", event => openSettings(event.detail?.tab));
	  offerUndo();
	  if (reading) {
	    app.path = getSource().path;
	    app.generated = !app.path;
	    mountHost(Reader);
	    restoreScroll();
	    return
	  }
	  injectNavTools();
	  const opened = await open().catch(error => {
	    console.error("[vowel] the editor couldn't open this page:", error);
	    app.status = "error";
	    app.message = error.message;
	    return false
	  });
	  if (!opened) return
	  const heading = document.querySelector("main > h1");
	  if (heading) editTitle(heading);
	  const main = content.parentElement;
	  const breadcrumbs = main.querySelector(":scope > nav[aria-label=Breadcrumbs]");
	  const built = main.querySelector(":scope > :is(picture.fm_image, [itemprop=image], figure:has(>[itemprop=image]))");
	  const builtImage = built ? built.outerHTML.replace(/\s(class|itemprop)="[^"]*"/g, "") : "";
	  const builtLinks = Object.fromEntries([...main.querySelectorAll(":scope > dl[class^=fm_]:not(.fm_tags) > dd:has(a[href])")]
	    .map(dd => [dd.parentElement.className.slice(3), dd.innerHTML]));
	  mount(Properties, { target: main, anchor: breadcrumbs ?? heading?.nextSibling ?? content, props: { part: "above" } });
	  const contents = main.querySelector(":scope > nav[aria-label=Contents]");
	  mount(Properties, { target: main, anchor: contents ?? content, props: { part: "below", builtImage, builtLinks } });
	  const footnotes = content.querySelector(":scope > section[aria-label=Footnotes]");
	  const marker = document.createComment(" the editor ends here ");
	  placement.footnotes = marker;
	  content.replaceWith(marker);
	  if (footnotes) marker.after(footnotes);
	  mount(Editor, { target: marker.parentNode, anchor: marker });
	  const blocks = document.querySelectorAll("#content > [data-type=node]");
	  if (blocks.length === 1 && !blocks[0].textContent.trim()) requestAnimationFrame(focusFirstBlock);
	  restoreScroll();
	  window.vowelEditor = app;
	  document.documentElement.dataset.vowelEditing = "true";
	}
	if (content && getSource().editor) start();

})();

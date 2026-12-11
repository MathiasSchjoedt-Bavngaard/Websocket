// Engine.IO / Socket.IO v3/v4 packet parser (pure JS, zero eval).

const EIO_TYPES = {
  "0": "OPEN",
  "1": "CLOSE",
  "2": "PING",
  "3": "PONG",
  "4": "MESSAGE",
  "5": "UPGRADE",
  "6": "NOOP",
};

const SIO_TYPES = {
  "0": "CONNECT",
  "1": "DISCONNECT",
  "2": "EVENT",
  "3": "ACK",
  "4": "CONNECT_ERROR",
  "5": "BINARY_EVENT",
  "6": "BINARY_ACK",
};

/**
 * Attempt to decode an Engine.IO / Socket.IO text frame.
 * @param {string} raw
 * @returns {object|null}
 */
export function decodeSocketIo(raw) {
  if (typeof raw !== "string" || raw.length === 0) return null;
  const eioCode = raw[0];
  if (!Object.prototype.hasOwnProperty.call(EIO_TYPES, eioCode)) return null;

  // Bare Engine.IO ping/pong/noop/upgrade/close
  if (raw.length === 1 && eioCode !== "4") {
    return {
      protocol: "socketio",
      summary: `EIO ${EIO_TYPES[eioCode]}`,
      meta: { engineType: EIO_TYPES[eioCode] },
      payload: { engineType: EIO_TYPES[eioCode] },
      truncated: false,
    };
  }

  // Engine.IO OPEN handshake: 0{"sid":"..."}
  if (eioCode === "0" && raw[1] === "{") {
    try {
      const payload = JSON.parse(raw.slice(1));
      return {
        protocol: "socketio",
        summary: `EIO OPEN (sid: ${payload.sid || "?"})`,
        meta: { engineType: "OPEN", sid: payload.sid },
        payload,
        truncated: false,
      };
    } catch {
      return null;
    }
  }

  // Socket.IO packet inside Engine.IO MESSAGE (4)
  if (eioCode !== "4" || raw.length < 2) return null;
  const sioCode = raw[1];
  if (!Object.prototype.hasOwnProperty.call(SIO_TYPES, sioCode)) return null;

  let rest = raw.slice(2);
  let attachments = null;
  if (sioCode === "5" || sioCode === "6") {
    const dashIdx = rest.indexOf("-");
    if (dashIdx === -1) return null;
    attachments = Number(rest.slice(0, dashIdx));
    rest = rest.slice(dashIdx + 1);
  }

  let namespace = "/";
  if (rest.startsWith("/")) {
    const commaIdx = rest.indexOf(",");
    if (commaIdx !== -1) {
      namespace = rest.slice(0, commaIdx);
      rest = rest.slice(commaIdx + 1);
    } else {
      namespace = rest;
      rest = "";
    }
  }

  let ackId = null;
  const ackMatch = /^(\d+)(.*)$/.exec(rest);
  if (ackMatch) {
    ackId = Number(ackMatch[1]);
    rest = ackMatch[2];
  }

  let payload = null;
  let eventName = null;
  if (rest.length > 0) {
    try {
      payload = JSON.parse(rest);
      if (Array.isArray(payload) && typeof payload[0] === "string" && (sioCode === "2" || sioCode === "5")) {
        eventName = payload[0];
      }
    } catch {
      return null;
    }
  }

  const packetType = SIO_TYPES[sioCode];
  const parts = [eventName || packetType];
  if (namespace !== "/") parts.push(`ns: ${namespace}`);
  if (ackId !== null) parts.push(`ack: #${ackId}`);

  return {
    protocol: "socketio",
    summary: parts.join(" · "),
    meta: { packetType, namespace, ackId, event: eventName, attachments },
    payload: payload ?? { packetType, namespace },
    truncated: false,
  };
}

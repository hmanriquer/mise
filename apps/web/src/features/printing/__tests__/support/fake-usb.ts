import { vi } from "vitest"
import type { UsbAccess } from "../../helpers/web-usb-transport"

const PRINTER_CLASS = 7
const BULK_OUT_ENDPOINT = 3
const CONNECTION_EVENTS = ["connect", "disconnect"] as const

type ConnectionEventType = (typeof CONNECTION_EVENTS)[number]
type ConnectionListener = (event: USBConnectionEvent) => void

// A POS58C3 as WebUSB sees it: one printer-class interface with a bulk OUT endpoint.
export function createFakeUsbPrinter() {
  const bulkOut = { endpointNumber: BULK_OUT_ENDPOINT, direction: "out", type: "bulk" }
  const alternate = { interfaceClass: PRINTER_CLASS, endpoints: [bulkOut] }
  const usbInterface = { interfaceNumber: 0, alternate, alternates: [alternate], claimed: false }
  const configuration = { configurationValue: 1, interfaces: [usbInterface] }
  const jobs: Uint8Array[] = []
  const state = { jobsUntilUnplugged: Number.POSITIVE_INFINITY }
  const device = {
    opened: false,
    configuration,
    configurations: [configuration],
    open: vi.fn(async () => {
      device.opened = true
    }),
    selectConfiguration: vi.fn(),
    claimInterface: vi.fn(async () => {
      usbInterface.claimed = true
    }),
    // createFakeUsb gives it the behaviour once the device is granted.
    forget: vi.fn(async () => undefined),
    transferOut: vi.fn(async (_endpoint: number, data: Uint8Array) => {
      if (jobs.length >= state.jobsUntilUnplugged) {
        throw new DOMException("The device was disconnected.", "NetworkError")
      }
      jobs.push(data)
      return { bytesWritten: data.length, status: "ok" }
    }),
  }
  return {
    device: device as unknown as USBDevice,
    jobs,
    unplug: () => {
      state.jobsUntilUnplugged = jobs.length
    },
    // The cable comes out after this many more jobs.
    unplugAfter: (jobCount: number) => {
      state.jobsUntilUnplugged = jobs.length + jobCount
    },
  }
}

export function createFakeUsb() {
  const listeners = new Map<ConnectionEventType, ConnectionListener[]>(
    CONNECTION_EVENTS.map((type) => [type, []]),
  )
  let granted: USBDevice[] = []
  let chooserPick: () => USBDevice = () => {
    throw new DOMException("No device selected.", "NotFoundError")
  }
  const emit = (type: ConnectionEventType, device: USBDevice) => {
    for (const listener of listeners.get(type) ?? []) {
      listener({ device } as USBConnectionEvent)
    }
  }
  const revoke = (device: USBDevice) => {
    granted = granted.filter((candidate) => candidate !== device)
  }
  // Like Chrome, a grant adds to the devices this origin keeps until forget() revokes it.
  const grant = (device: USBDevice) => {
    vi.mocked(device.forget).mockImplementation(async () => revoke(device))
    revoke(device)
    granted = [...granted, device]
  }
  const usb = {
    getDevices: vi.fn(async () => granted),
    requestDevice: vi.fn(async () => {
      const picked = chooserPick()
      grant(picked)
      return picked
    }),
    addEventListener: (type: ConnectionEventType, listener: ConnectionListener) => {
      listeners.get(type)?.push(listener)
    },
  }
  return {
    usb: usb as unknown as UsbAccess,
    requestDevice: usb.requestDevice,
    // The owner will pick this device in the chooser.
    offerInChooser: (device: USBDevice) => {
      chooserPick = () => device
    },
    // Paired on an earlier visit: getDevices() returns it without the chooser.
    grantEarlier: grant,
    plugIn: (device: USBDevice) => {
      grant(device)
      emit("connect", device)
    },
    // getDevices() lists only plugged-in devices; the grant comes back on replug.
    unplug: (device: USBDevice) => {
      revoke(device)
      emit("disconnect", device)
    },
  }
}

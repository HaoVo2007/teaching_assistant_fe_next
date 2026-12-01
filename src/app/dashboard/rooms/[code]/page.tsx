import type { Metadata } from "next"
import { RoomView } from "@/components/dashboard/room-view"

export const metadata: Metadata = {
  title: "Phòng · Teaching Assistant",
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  return <RoomView code={code} />
}

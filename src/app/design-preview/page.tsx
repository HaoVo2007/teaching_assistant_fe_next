"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DesignPreviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <div>
        <h1>Teaching Assignment</h1>
        <p className="mt-2 text-muted-foreground">
          Nền tảng quản lý giảng dạy cho giáo viên tiểu học.
        </p>
      </div>

      <section className="flex flex-wrap gap-3">
        <Button>Tạo mới</Button>
        <Button variant="secondary">Xem chi tiết</Button>
        <Button variant="outline">Hủy</Button>
        <Button variant="ghost">Bỏ qua</Button>
        <Button variant="destructive">Xóa</Button>
        <Button disabled>Đang tải</Button>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Ngân hàng câu hỏi</CardTitle>
          <CardDescription>Lọc theo môn học, lớp và chủ đề.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="topic">Chủ đề</Label>
            <Input id="topic" placeholder="Ví dụ: Phép cộng trong phạm vi 10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Môn học</Label>
            <Select>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn môn học" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Toán">Toán</SelectItem>
                <SelectItem value="Tiếng Việt">Tiếng Việt</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Hoàn thành</Badge>
            <Badge variant="pending">Chờ xử lý</Badge>
            <Badge variant="destructive">Lỗi</Badge>
            <Badge variant="info">Thông tin</Badge>
            <Badge variant="special">Trò chơi</Badge>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="outline">Hủy</Button>
          <Button>Lưu câu hỏi</Button>
        </CardFooter>
      </Card>

      <Tabs defaultValue="class">
        <TabsList>
          <TabsTrigger value="class">Lớp học</TabsTrigger>
          <TabsTrigger value="homework">Bài tập</TabsTrigger>
        </TabsList>
        <TabsContent value="class" className="pt-4">
          Danh sách lớp và sĩ số học sinh.
        </TabsContent>
        <TabsContent value="homework" className="pt-4">
          Trạng thái hoàn thành và hạn nộp.
        </TabsContent>
      </Tabs>

      <Dialog>
        <DialogTrigger render={<Button variant="secondary" />}>
          Mở hộp thoại
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa bài tập</DialogTitle>
            <DialogDescription>
              Bài tập đã giao sẽ bị gỡ khỏi lớp. Thao tác này không hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Hủy</DialogClose>
            <Button variant="destructive">Xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}

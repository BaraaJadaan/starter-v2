import { ar } from '@app/shared';
import {
  Badge,
  Button,
  Checkbox,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@app/ui';
import * as React from 'react';

export function Component() {
  const { toast } = useToast();
  const [submissionDate, setSubmissionDate] = React.useState<Date | undefined>(undefined);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{ar.gallery.title}</h1>
        <p className="text-sm text-muted-foreground">{ar.gallery.subtitle}</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">الأزرار</h2>
        <div className="flex flex-wrap gap-2">
          <Button>زر أساسي</Button>
          <Button variant="secondary">زر ثانوي</Button>
          <Button variant="outline">زر محاط</Button>
          <Button variant="ghost">زر شفاف</Button>
          <Button variant="destructive">زر حذف</Button>
          <Button variant="link">زر رابط</Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">الحقول</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="gallery-name">الاسم الكامل</Label>
            <Input id="gallery-name" placeholder="اكتب الاسم الكامل" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="gallery-notes">ملاحظات</Label>
            <Textarea id="gallery-notes" placeholder="ملاحظات إضافية" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="gallery-type">نوع الطلب</Label>
            <Select>
              <SelectTrigger id="gallery-type" className="w-full">
                <SelectValue placeholder="اختر النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="internal">داخلي</SelectItem>
                <SelectItem value="external">خارجي</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="gallery-date">تاريخ التقديم</Label>
            <DatePicker
              id="gallery-date"
              value={submissionDate}
              onChange={setSubmissionDate}
              className="w-full"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Checkbox id="gallery-terms" />
            <Label htmlFor="gallery-terms">الموافقة على الشروط</Label>
          </div>
          <RadioGroup defaultValue="first" className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="first" id="gallery-radio-first" />
              <Label htmlFor="gallery-radio-first">الخيار الأول</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="second" id="gallery-radio-second" />
              <Label htmlFor="gallery-radio-second">الخيار الثاني</Label>
            </div>
          </RadioGroup>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">النوافذ والقوائم</h2>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">فتح نافذة حوار</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>عنوان النافذة</DialogTitle>
                <DialogDescription>
                  نافذة تجريبية للتحقق من التنقل بلوحة المفاتيح والإغلاق بمفتاح Escape.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">إغلاق</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">قائمة منسدلة</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
              <DropdownMenuItem>تعديل</DropdownMenuItem>
              <DropdownMenuItem>تصدير</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">حذف</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost">تلميح</Button>
            </TooltipTrigger>
            <TooltipContent>نص التلميح</TooltipContent>
          </Tooltip>

          <Button
            variant="secondary"
            onClick={() => {
              toast({ title: 'تم الحفظ', description: 'تمت العملية بنجاح.' });
            }}
          >
            إظهار إشعار
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">التبويبات والشارات</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>افتراضي</Badge>
          <Badge variant="secondary">ثانوي</Badge>
          <Badge variant="outline">محاط</Badge>
          <Badge variant="destructive">مهم</Badge>
        </div>
        <Tabs defaultValue="first-tab">
          <TabsList>
            <TabsTrigger value="first-tab">التبويب الأول</TabsTrigger>
            <TabsTrigger value="second-tab">التبويب الثاني</TabsTrigger>
          </TabsList>
          <TabsContent value="first-tab">محتوى التبويب الأول.</TabsContent>
          <TabsContent value="second-tab">محتوى التبويب الثاني.</TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

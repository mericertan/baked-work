# Education Fake DB

Sınıf, öğretmen ve öğrenci kayıtlarını bellekte tutan basit Node.js API örneği.
Veritabanı kullanmaz; sunucu yeniden başlayınca kayıtlar başlangıç verilerine döner.

## Başlatma

Node.js 20 veya üzeri gerekir. Proje klasöründe `npm run dev` komutunu çalıştır.
API varsayılan olarak `http://localhost:3001` adresinde başlar. Farklı port için
PowerShell'de `$env:PORT=3002` ayarla.

## Veri yapısı

- Öğretmen: `id`, `name`, `subject`
- Öğrenci: `id`, `name`
- Sınıf: `id`, `name`, `grade`, en fazla bir `teacherId`, en fazla beş `studentIds`

Başlangıçta bir örnek sınıf, bir öğretmen ve beş öğrenci bulunur.

## Uç noktalar

```text
GET    /health
GET    /api/teachers
POST   /api/teachers                  { "name": "Ayşe Yılmaz", "subject": "Matematik" }
GET    /api/students
POST   /api/students                  { "name": "Ece Demir" }
GET    /api/classes
POST   /api/classes                   { "name": "6-A", "grade": 6 }
GET    /api/classes/:classId
POST   /api/classes/:classId/teacher  { "teacherId": "..." }
DELETE /api/classes/:classId/teacher
POST   /api/classes/:classId/students { "studentId": "..." }
DELETE /api/classes/:classId/students/:studentId
```

Sınıf yanıtı öğretmen ve öğrencileri kayıtlarıyla birlikte döndürür. Altıncı
öğrenci ataması `409` yanıtıyla reddedilir.

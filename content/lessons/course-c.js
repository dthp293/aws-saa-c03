/* Bài học — module 2: Design Resilient Architectures. */
(window.CLF.course = window.CLF.course || []).push(
  // ───────────────────────── 2-1 ─────────────────────────
  {
    id: "2-1",
    module: 2,
    title: "Nền tảng của kiến trúc co giãn: scaling, stateless, multi-tier và loose coupling",
    mins: 20,
    goals: [
      "Phân biệt horizontal scaling (scale out) và vertical scaling (scale up), biết khi nào đề thi muốn cái nào",
      "Hiểu vì sao tầng ứng dụng phải stateless và nên đẩy state (session, file, dữ liệu) ra đâu",
      "Vẽ được kiến trúc multi-tier chuẩn trên AWS và chỉ ra từng tầng co giãn bằng cách nào",
      "Hiểu loose coupling (tách rời) và các nguyên tắc thiết kế microservices",
      "Chọn đúng loại lưu trữ object, file, block cho từng yêu cầu"
    ],
    html: `
<h3>Resilient nghĩa là gì trong đề SAA?</h3>
<p>Domain 2 chiếm <b>26%</b> đề thi và có hai nhiệm vụ: <b>Task 2.1</b> thiết kế kiến trúc <i>scalable and loosely coupled</i> (co giãn được và tách rời), <b>Task 2.2</b> thiết kế kiến trúc <i>highly available and/or fault-tolerant</i> (sẵn sàng cao, chịu lỗi). Hai nhiệm vụ này bổ sung cho nhau: hệ thống co giãn tốt mà một thành phần chết kéo sập cả dây chuyền thì vẫn chưa "resilient" (bền vững).</p>
<p>Ở CLF-C02 bạn chỉ cần biết "Auto Scaling giúp co giãn". Ở SAA, đề đưa một tình huống có ràng buộc ("không được sửa code", "ít công vận hành nhất", "không mất đơn hàng khi tải tăng đột biến") và bạn phải chọn <b>thiết kế</b> đáp ứng đúng các ràng buộc đó. Bài này dựng bộ khung tư duy; các bài sau đi vào từng dịch vụ.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Một quán phở đông khách có hai cách phục vụ nhiều hơn: đổi sang cái nồi to hơn (<b>scale up</b>) hoặc mở thêm nhiều quầy giống hệt nhau (<b>scale out</b>). Nồi to đến mấy cũng có giới hạn, và khi nồi hỏng thì cả quán nghỉ. Nhiều quầy thì thêm bớt tuỳ lượng khách, một quầy hỏng các quầy khác vẫn bán. Nhưng muốn khách sang quầy nào cũng được phục vụ như nhau thì <b>phiếu gọi món không được nằm trong đầu một anh nhân viên</b>: phải ghi vào sổ chung. Đó chính là "stateless".</p>
</div>

<h3>Vertical scaling và horizontal scaling</h3>
<table><tr><th></th><th>Vertical scaling (scale up/down)</th><th>Horizontal scaling (scale out/in)</th></tr>
<tr><td>Cách làm</td><td>Đổi sang instance lớn hơn (thêm CPU, RAM)</td><td>Thêm nhiều instance cùng loại sau load balancer</td></tr>
<tr><td>Giới hạn</td><td>Có trần: loại instance lớn nhất</td><td>Gần như không có trần</td></tr>
<tr><td>Gián đoạn</td><td>EC2 và RDS thường phải dừng/khởi động lại khi đổi cỡ</td><td>Không gián đoạn, thêm bớt từng máy</td></tr>
<tr><td>Độ sẵn sàng</td><td>Vẫn là một điểm hỏng duy nhất</td><td>Trải được trên nhiều AZ, một máy hỏng không sao</td></tr>
<tr><td>Yêu cầu</td><td>Không cần sửa ứng dụng</td><td>Ứng dụng phải stateless (hoặc tách state ra ngoài)</td></tr></table>
<p>Trên AWS, <b>horizontal scaling là lựa chọn mặc định</b> cho tầng web/app: Amazon EC2 Auto Scaling, Amazon ECS service auto scaling, AWS Lambda (tự scale theo số request). Vertical scaling vẫn có chỗ đứng: database quan hệ chỉ có một node ghi (tăng cỡ instance để ghi nhanh hơn), hoặc ứng dụng cũ không thể chạy nhiều bản song song.</p>
<p><b>Elasticity</b> (tính đàn hồi) là scale <i>tự động theo cả hai chiều</i>: tăng khi tải lên, giảm khi tải xuống để không trả tiền thừa. <b>Scalability</b> chỉ nói hệ thống <i>có khả năng</i> lớn lên.</p>

<h3>Stateless và stateful: state nằm ở đâu?</h3>
<p><b>State</b> là mọi thứ máy chủ phải "nhớ" giữa hai request: phiên đăng nhập (session), giỏ hàng, file người dùng tải lên, dữ liệu tạm. Máy chủ <b>stateful</b> giữ state ngay trên nó (RAM, ổ đĩa cục bộ). Hậu quả: request sau phải quay lại đúng máy đó, máy bị Auto Scaling thu hồi là mất state, và không thể chia tải đều.</p>
<p>Máy chủ <b>stateless</b> không giữ gì giữa các request, nên máy nào xử lý request nào cũng được và có thể thêm/bớt/thay thế bất kỳ lúc nào. Cách làm chuẩn là <b>đẩy state ra dịch vụ dùng chung</b>:</p>
<table><tr><th>Loại state</th><th>Đưa ra đâu</th></tr>
<tr><td>Session, giỏ hàng</td><td><b>Amazon ElastiCache</b> (Valkey/Redis OSS) hoặc <b>Amazon DynamoDB</b></td></tr>
<tr><td>File người dùng tải lên, ảnh, báo cáo</td><td><b>Amazon S3</b> (object); nếu ứng dụng cần đường dẫn file chung kiểu POSIX thì <b>Amazon EFS</b></td></tr>
<tr><td>Dữ liệu nghiệp vụ</td><td>Amazon RDS, Aurora, DynamoDB</td></tr>
<tr><td>Việc đang chờ xử lý</td><td>Hàng đợi <b>Amazon SQS</b></td></tr>
<tr><td>Cấu hình, mật khẩu</td><td>AWS Systems Manager Parameter Store, AWS Secrets Manager</td></tr></table>
<p>Nếu <b>không thể sửa ứng dụng</b>, có thể bật <b>sticky sessions</b> (session affinity) trên Application Load Balancer để mọi request của một người dùng về cùng một máy. Đây là giải pháp chữa cháy: tải chia không đều và người dùng vẫn mất session khi máy đó bị thay.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Người dùng bị đăng xuất mỗi khi Auto Scaling group scale in" → nguyên nhân là session lưu trên từng EC2. Đáp án tốt nhất là <b>đưa session ra ElastiCache hoặc DynamoDB</b>, không phải tắt scale in, cũng không phải tăng cỡ instance. Sticky sessions chỉ đúng khi đề nói rõ không được thay đổi ứng dụng.</p>
</div>

<h3>Kiến trúc multi-tier (nhiều tầng)</h3>
<p>Kiến trúc web kinh điển gồm 3 tầng, mỗi tầng co giãn độc lập và chỉ nói chuyện với tầng kề nó:</p>
<div class="flow"><span>Người dùng</span><span>Route 53 + CloudFront</span><span>ALB (public subnet)</span><span>Web/App: EC2 Auto Scaling ở nhiều AZ (private subnet)</span><span>Database: RDS Multi-AZ / Aurora (private subnet)</span></div>
<ul>
<li><b>Presentation tier</b> (trình bày): nội dung tĩnh trên S3 + CloudFront, load balancer nhận request.</li>
<li><b>Application tier</b> (logic): EC2 trong Auto Scaling group, container trên ECS/EKS, hoặc Lambda. Phải stateless. Khi tách web và app thành hai tầng riêng, đặt một <b>internal load balancer</b> ở giữa để hai tầng scale độc lập.</li>
<li><b>Data tier</b> (dữ liệu): RDS/Aurora, DynamoDB, ElastiCache. Scale đọc bằng read replica và cache, scale ghi bằng instance lớn hơn hoặc chuyển sang DynamoDB.</li>
</ul>
<p>Phiên bản <b>serverless</b> của cùng mô hình: S3 + CloudFront → Amazon API Gateway → AWS Lambda → DynamoDB (hoặc Aurora Serverless). Không có máy chủ nào để vá hay scale.</p>

<h3>Loose coupling: tách rời các thành phần</h3>
<p>Hai thành phần <b>tightly coupled</b> (gắn chặt) khi A gọi thẳng B và phải chờ B trả lời: B chậm thì A chậm, B chết thì A lỗi, B không kịp scale thì request rơi. <b>Loose coupling</b> đặt một lớp trung gian ở giữa để mỗi bên hỏng, chậm hoặc scale mà bên kia không bị ảnh hưởng.</p>
<table><tr><th>Lớp trung gian</th><th>Tách rời theo kiểu nào</th></tr>
<tr><td><b>Elastic Load Balancing</b></td><td>Đồng bộ: client không cần biết có bao nhiêu máy phía sau, máy hỏng bị loại khỏi vòng</td></tr>
<tr><td><b>Amazon SQS</b> (queue)</td><td>Bất đồng bộ: bên gửi bỏ việc vào hàng đợi rồi đi tiếp, bên nhận xử lý theo tốc độ của mình. Hàng đợi là bộ đệm khi tải tăng vọt</td></tr>
<tr><td><b>Amazon SNS</b> (pub/sub)</td><td>Một sự kiện, nhiều bên nhận; bên phát không biết ai nhận</td></tr>
<tr><td><b>Amazon EventBridge</b></td><td>Định tuyến sự kiện theo nội dung giữa dịch vụ AWS, ứng dụng riêng và SaaS</td></tr>
<tr><td><b>AWS Step Functions</b></td><td>Điều phối nhiều bước, có retry và xử lý lỗi</td></tr>
<tr><td><b>Amazon API Gateway</b></td><td>Hợp đồng API ổn định phía trước, backend thay đổi tự do</td></tr></table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon giờ là nền tảng đặt bánh trên toàn quốc. Bản đầu tiên Minh viết rất "liền một khối": khách bấm Đặt hàng, web server ghi đơn, <i>gọi thẳng</i> dịch vụ thanh toán, rồi <i>gọi thẳng</i> dịch vụ gửi email, xong mới trả kết quả. Dịp 20/10 dịch vụ email nghẽn, thế là khách không đặt được bánh dù kho còn đầy hàng.</p>
<p>Minh sửa lại: web server chỉ ghi đơn và đẩy một message "đơn mới" vào hàng đợi, trả lời khách ngay. Các dịch vụ thanh toán, email, in hoá đơn tự lấy việc về xử lý. Email nghẽn thì message nằm chờ trong hàng đợi, không đơn nào mất. Đó là loose coupling.</p>
</div>

<h3>Nguyên tắc thiết kế microservices</h3>
<p><b>Monolith</b> là một khối ứng dụng duy nhất: phải deploy cả khối, phải scale cả khối dù chỉ một chức năng bị quá tải. <b>Microservices</b> chia thành các dịch vụ nhỏ, mỗi dịch vụ:</p>
<ul>
<li>Làm một việc nghiệp vụ, <b>deploy và scale độc lập</b>.</li>
<li><b>Sở hữu dữ liệu của riêng nó</b> (không dùng chung một database với dịch vụ khác).</li>
<li>Giao tiếp qua <b>API</b> (đồng bộ: API Gateway, ALB) hoặc <b>message/event</b> (bất đồng bộ: SQS, SNS, EventBridge).</li>
<li><b>Stateless</b>, chạy trong container (ECS, EKS, Fargate) hoặc Lambda.</li>
<li>Chịu được lỗi của dịch vụ khác: timeout, retry có <i>exponential backoff</i>, hàng đợi lỗi (dead-letter queue).</li>
</ul>
<p>Đề thi thường hỏi ngược: "cần tách một monolith để các nhóm deploy độc lập và mỗi phần scale riêng" → microservices trên container + API Gateway/ALB + SQS/SNS/EventBridge.</p>

<h3>Ba loại lưu trữ: object, file, block</h3>
<table><tr><th>Loại</th><th>Dịch vụ</th><th>Đặc điểm cần nhớ</th><th>Chọn khi</th></tr>
<tr><td><b>Object</b></td><td>Amazon S3</td><td>Truy cập qua API/HTTP, dung lượng không giới hạn, dữ liệu tự nằm ở nhiều AZ</td><td>File tĩnh, ảnh, video, backup, data lake, state dùng chung của tầng web</td></tr>
<tr><td><b>File</b></td><td>Amazon EFS (NFS, Linux), Amazon FSx (Windows/SMB, Lustre, NetApp ONTAP, OpenZFS)</td><td><b>Nhiều máy cùng mount</b> một lúc, có cây thư mục</td><td>Nhiều EC2/container cần chung thư mục; ứng dụng cũ cần file share</td></tr>
<tr><td><b>Block</b></td><td>Amazon EBS, instance store</td><td>Ổ đĩa gắn cho <b>một</b> instance, độ trễ thấp; mặc định EBS nằm trong <b>một AZ</b></td><td>Ổ hệ điều hành, database tự cài trên EC2</td></tr></table>
<p><b>Instance store</b> là ổ vật lý gắn sẵn trên máy chủ: rất nhanh nhưng <i>ephemeral</i> (dữ liệu mất khi instance stop/terminate hoặc phần cứng hỏng), chỉ dùng cho cache, buffer, dữ liệu tạm.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Tầng web đang lưu file upload trên EBS của từng máy → khi scale out, máy mới không thấy file của máy cũ. Sửa bằng <b>S3</b> (tốt nhất nếu sửa được code) hoặc <b>EFS</b> (khi ứng dụng cần đường dẫn file như cũ, "minimal changes"). Gắn thêm EBS hay tăng cỡ EBS không giải quyết được vì EBS không chia sẻ giữa các máy ở nhiều AZ.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Users lose their session when instances are terminated" → lưu session ở <b>ElastiCache / DynamoDB</b>.</li>
<li>"Cannot change the application" + cần giữ phiên → <b>ALB sticky sessions</b>.</li>
<li>"Decouple", "buffer", "absorb spikes", "process asynchronously" → <b>Amazon SQS</b>.</li>
<li>"Shared file system for multiple Linux instances across AZs" → <b>Amazon EFS</b>; Windows/SMB → <b>FSx for Windows File Server</b>.</li>
<li>"Scale each component independently", "teams deploy independently" → <b>microservices</b> (container/Lambda + API + messaging).</li>
<li>"Unpredictable traffic, no servers to manage" → API Gateway + Lambda + DynamoDB.</li>
<li>Database ghi quá tải, không sửa được ứng dụng → <b>vertical scaling</b> (instance lớn hơn); đọc quá tải → read replica / cache.</li>
</ul></div>
`,
    summary: [
      "Horizontal scaling (thêm máy) là mặc định trên AWS vì không có trần và trải được nhiều AZ; vertical scaling (máy lớn hơn) có trần và thường gây gián đoạn.",
      "Muốn scale ngang, tầng ứng dụng phải stateless: session ra ElastiCache/DynamoDB, file ra S3/EFS, việc chờ xử lý ra SQS.",
      "Sticky sessions chỉ là giải pháp khi không sửa được ứng dụng; nó không cứu session khi máy bị thay.",
      "Multi-tier: mỗi tầng (web, app, data) ở subnet riêng, scale độc lập, nối với nhau qua load balancer hoặc hàng đợi.",
      "Loose coupling = đặt ELB, SQS, SNS, EventBridge, Step Functions hoặc API Gateway giữa các thành phần để lỗi không lan truyền.",
      "Microservices: mỗi dịch vụ một việc, dữ liệu riêng, deploy và scale độc lập, giao tiếp qua API hoặc event.",
      "Object = S3; file dùng chung = EFS/FSx; block cho một instance = EBS; instance store là dữ liệu tạm."
    ],
    terms: [
      ["horizontal scaling (scale out)", "mở rộng ngang: thêm nhiều máy cùng loại"],
      ["vertical scaling (scale up)", "mở rộng dọc: đổi sang máy lớn hơn"],
      ["elasticity", "tính đàn hồi: tự tăng giảm tài nguyên theo tải"],
      ["stateless", "không giữ trạng thái giữa các request"],
      ["stateful", "có giữ trạng thái trên máy (session, file cục bộ)"],
      ["sticky sessions (session affinity)", "ghim phiên: request của một người dùng luôn về cùng một máy"],
      ["multi-tier architecture", "kiến trúc nhiều tầng (web, ứng dụng, dữ liệu)"],
      ["loose coupling", "tách rời: các thành phần ít phụ thuộc trực tiếp vào nhau"],
      ["tightly coupled", "gắn chặt: thành phần này hỏng kéo theo thành phần kia"],
      ["microservices", "kiến trúc gồm nhiều dịch vụ nhỏ độc lập"],
      ["monolith", "ứng dụng nguyên khối"],
      ["ephemeral storage", "lưu trữ tạm, mất khi instance dừng"]
    ]
  },
  // ───────────────────────── 2-2 ─────────────────────────
  {
    id: "2-2",
    module: 2,
    title: "Hàng đợi và pub/sub: Amazon SQS, Amazon SNS, Amazon MQ",
    mins: 24,
    goals: [
      "Hiểu queue (hàng đợi) khác pub/sub (phát–đăng ký) thế nào và khi nào dùng cái nào",
      "Nắm các thiết lập SQS hay bị hỏi: standard và FIFO, visibility timeout, long polling, dead-letter queue, delay",
      "Thiết kế được mẫu fan-out SNS + SQS và lọc message bằng filter policy",
      "Biết khi nào phải chọn Amazon MQ thay cho SQS/SNS",
      "Scale đội worker theo độ dài hàng đợi"
    ],
    html: `
<h3>Hai kiểu nhắn tin: queue và pub/sub</h3>
<p>Ở bài trước, Minh đã tách dịch vụ đặt hàng khỏi dịch vụ email bằng một "lớp trung gian". Lớp đó có hai kiểu cơ bản:</p>
<table><tr><th></th><th>Queue (hàng đợi)</th><th>Pub/sub (publish/subscribe)</th></tr>
<tr><td>Dịch vụ</td><td><b>Amazon SQS</b></td><td><b>Amazon SNS</b></td></tr>
<tr><td>Ai nhận?</td><td>Mỗi message được <b>một</b> consumer xử lý</td><td>Mỗi message được <b>mọi</b> subscriber nhận một bản</td></tr>
<tr><td>Cách nhận</td><td><b>Pull</b>: consumer chủ động hỏi hàng đợi (polling)</td><td><b>Push</b>: SNS đẩy tới subscriber</td></tr>
<tr><td>Lưu giữ</td><td>Message nằm trong hàng đợi đến khi được xử lý và xoá</td><td>Không lưu: subscriber vắng mặt thì lỡ (trừ khi subscriber là hàng đợi SQS)</td></tr>
<tr><td>Dùng khi</td><td>Tách rời, làm bộ đệm, chia việc cho nhiều worker</td><td>Một sự kiện cần báo cho nhiều hệ thống, gửi thông báo</td></tr></table>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>SQS</b> giống cái thanh kẹp phiếu order trong bếp: phục vụ kẹp phiếu lên rồi quay ra đón khách, đầu bếp nào rảnh thì gỡ một phiếu xuống làm, mỗi phiếu chỉ một người làm. <b>SNS</b> giống cái loa phường: phát một lần, ai đăng ký nghe thì đều nghe được, lúc phát mà bạn đi vắng thì lỡ.</p>
</div>

<h3>Amazon SQS: các con số và khái niệm phải thuộc</h3>
<p>SQS là hàng đợi được quản lý hoàn toàn (fully managed), tự co giãn, không cần tạo máy chủ. Vòng đời một message: producer <b>gửi</b> → consumer <b>nhận</b> → xử lý xong thì consumer <b>xoá</b>.</p>
<ul>
<li><b>Visibility timeout</b>: khi một consumer nhận message, message bị <i>ẩn</i> với các consumer khác trong một khoảng thời gian (mặc định <b>30 giây</b>, tối đa <b>12 giờ</b>). Nếu hết thời gian mà consumer chưa xoá (do lỗi hoặc xử lý quá lâu), message <b>hiện lại</b> và được consumer khác nhận. Vì thế visibility timeout phải <b>dài hơn thời gian xử lý</b>, nếu không message bị xử lý trùng.</li>
<li><b>Message retention</b>: message được giữ mặc định <b>4 ngày</b>, chỉnh được từ 60 giây đến <b>14 ngày</b>.</li>
<li><b>Kích thước message</b>: tối đa <b>1 MiB</b> (trước đây là 256 KB). Lớn hơn thì lưu payload trên S3 và gửi con trỏ qua SQS (Extended Client Library).</li>
<li><b>Long polling</b>: consumer chờ tối đa <b>20 giây</b> để có message thay vì nhận câu trả lời rỗng ngay. Giảm số lần gọi rỗng nên <b>giảm chi phí</b>. Short polling (mặc định) trả lời ngay lập tức.</li>
<li><b>Delay queue / message timer</b>: hoãn giao message mới tối đa <b>15 phút</b>.</li>
<li><b>Batch</b>: gửi/nhận/xoá tối đa <b>10 message</b> một lần gọi.</li>
</ul>

<h3>Standard queue và FIFO queue</h3>
<table><tr><th></th><th>Standard</th><th>FIFO</th></tr>
<tr><td>Thông lượng</td><td>Gần như không giới hạn</td><td>300 lệnh gọi API/giây mỗi thao tác (3.000 message/giây khi gom batch 10); bật <i>high throughput mode</i> để cao hơn</td></tr>
<tr><td>Thứ tự</td><td>Best-effort (có thể lệch)</td><td>Đúng thứ tự trong từng <b>message group</b> (MessageGroupId)</td></tr>
<tr><td>Trùng lặp</td><td><b>At-least-once</b>: đôi khi giao trùng → consumer phải idempotent</td><td><b>Exactly-once processing</b>: không đưa bản trùng vào hàng đợi (deduplication)</td></tr>
<tr><td>Tên</td><td>Tuỳ ý</td><td>Phải kết thúc bằng <code>.fifo</code></td></tr></table>
<p>Chọn FIFO khi đề nói "must be processed in the order received", "no duplicates", "exactly once" (giao dịch tài chính, cập nhật tồn kho theo thứ tự). Còn lại dùng standard vì thông lượng cao hơn. Dùng <b>MessageGroupId</b> khéo (ví dụ mỗi khách hàng một group) để vẫn xử lý song song giữa các group mà giữ thứ tự trong từng group.</p>

<h3>Dead-letter queue (DLQ): chỗ chứa message "độc"</h3>
<p>Một message lỗi định dạng có thể làm consumer thất bại mãi: nhận, lỗi, hiện lại, nhận tiếp… (gọi là <i>poison message</i>). <b>Dead-letter queue</b> là một hàng đợi khác để SQS chuyển message sang sau khi nó đã được nhận quá <b>maxReceiveCount</b> lần mà chưa bị xoá (cấu hình trong <i>redrive policy</i>).</p>
<ul>
<li>DLQ phải ở <b>cùng account và cùng Region</b> với hàng đợi nguồn; DLQ của hàng đợi FIFO cũng phải là FIFO.</li>
<li>Đặt CloudWatch alarm trên số message của DLQ để biết có lỗi.</li>
<li>Sửa lỗi xong, dùng <b>DLQ redrive</b> để đưa message trở lại hàng đợi nguồn.</li>
</ul>

<h3>Amazon SNS và mẫu fan-out</h3>
<p>SNS có <b>topic</b>; publisher gửi message vào topic, SNS đẩy tới mọi <b>subscription</b>: hàng đợi SQS, hàm Lambda, endpoint HTTP/HTTPS, Amazon Data Firehose, email, SMS, push notification trên điện thoại.</p>
<p><b>Fan-out</b> là mẫu thiết kế quan trọng nhất: <b>một topic SNS → nhiều hàng đợi SQS</b>, mỗi hàng đợi phục vụ một hệ thống.</p>
<div class="flow"><span>Dịch vụ đặt hàng</span><span>SNS topic "đơn-mới"</span><span>SQS thanh toán · SQS kho · SQS email</span><span>Mỗi dịch vụ tự xử lý theo tốc độ riêng</span></div>
<p>Lợi ích: dịch vụ đặt hàng chỉ publish <b>một lần</b>; thêm hệ thống mới chỉ cần thêm một subscription, không sửa publisher; mỗi hàng đợi giữ message cho đến khi hệ thống của nó xử lý xong, nên một hệ thống chết không làm mất message và không ảnh hưởng hệ thống khác.</p>
<ul>
<li><b>Message filtering</b>: mặc định mỗi subscriber nhận <i>mọi</i> message. Gắn <b>filter policy</b> cho subscription để chỉ nhận message thoả điều kiện (ví dụ chỉ đơn có <code>loại = "bánh cưới"</code>). Không cần viết code lọc ở consumer.</li>
<li><b>SNS FIFO topic</b> đi cặp với <b>SQS FIFO queue</b> khi cần fan-out mà vẫn giữ thứ tự và không trùng.</li>
<li>SNS cũng có DLQ cho từng subscription (message không giao được cho subscriber).</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Mỗi đơn mới của BánhNgon cần ba việc: trừ tồn kho, gửi email xác nhận, cập nhật bảng điều khiển doanh thu. Minh tạo SNS topic <i>don-moi</i> và ba hàng đợi SQS đăng ký vào topic. Tuần sau, đội marketing muốn nhận riêng các đơn trên 2 triệu đồng: Minh thêm hàng đợi thứ tư với filter policy theo thuộc tính <i>giá trị đơn</i>, không đụng tới code đặt hàng.</p>
<p>Một lần đội kho deploy lỗi, worker kho crash liên tục. Message tồn kho nằm yên trong hàng đợi của kho; sau 5 lần nhận thất bại chúng chuyển sang DLQ. Sửa xong, Minh bấm redrive, mọi đơn được trừ kho đầy đủ. Email và doanh thu không hề bị ảnh hưởng.</p>
</div>

<h3>Scale worker theo hàng đợi</h3>
<p>Đội worker (EC2 trong Auto Scaling group, ECS task) nên scale theo <b>lượng việc đang chờ</b>, không phải theo CPU. Chỉ số gốc là <code>ApproximateNumberOfMessagesVisible</code> của SQS. AWS khuyến nghị dùng target tracking với chỉ số tự tính <b>backlog per instance</b> = số message đang chờ ÷ số instance đang chạy, để số máy tăng tỉ lệ với hàng đợi.</p>
<p>Với <b>AWS Lambda</b> thì không cần tự scale: tạo <i>event source mapping</i>, Lambda tự poll hàng đợi, gọi hàm theo từng batch và tự tăng số hàm chạy song song.</p>
<p>Hàng đợi còn là công cụ <b>bảo vệ database</b>: khi lượng ghi tăng vọt, đưa lệnh ghi vào SQS rồi cho worker ghi dần với tốc độ database chịu được (<i>queue-based load leveling</i>), thay vì để request rơi.</p>

<h3>Amazon MQ: khi ứng dụng cũ nói "tiếng" khác</h3>
<p>SQS và SNS dùng API riêng của AWS. Nhiều ứng dụng on-premises lại dùng message broker truyền thống với giao thức chuẩn ngành như <b>JMS, AMQP, MQTT, STOMP, OpenWire</b>. <b>Amazon MQ</b> là dịch vụ message broker được quản lý cho <b>Apache ActiveMQ</b> và <b>RabbitMQ</b>, giúp chuyển broker hiện có lên AWS <b>mà không phải viết lại code nhắn tin</b>.</p>
<table><tr><th>Tình huống</th><th>Chọn</th></tr>
<tr><td>Ứng dụng mới, cloud-native, cần scale gần như vô hạn, ít vận hành</td><td>SQS / SNS</td></tr>
<tr><td>Di chuyển ứng dụng đang dùng ActiveMQ, RabbitMQ, IBM MQ… qua JMS/AMQP/MQTT, không muốn sửa code</td><td><b>Amazon MQ</b></td></tr>
<tr><td>Cần phát lại dữ liệu, nhiều consumer đọc cùng một luồng theo thứ tự, phân tích real-time</td><td>Amazon Kinesis Data Streams / Amazon MSK (bài ở Domain 3)</td></tr></table>
<p>Amazon MQ chạy trên broker instance nên không "vô hạn" như SQS; để sẵn sàng cao, triển khai broker dạng active/standby ở nhiều AZ (ActiveMQ) hoặc cluster (RabbitMQ).</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>SNS không phải hàng đợi</b>: nếu consumer có thể ngừng hoạt động mà không được mất message, phải có SQS đứng sau SNS.</li>
<li>Message bị xử lý <b>hai lần</b> → kiểm tra visibility timeout có ngắn hơn thời gian xử lý không; không phải cứ đổi sang FIFO là xong.</li>
<li>"Giữ thứ tự" + "thông lượng rất cao" → vẫn là FIFO (bật high throughput, chia nhiều message group), không phải standard.</li>
<li>Thấy "JMS", "AMQP", "MQTT", "existing message broker" → Amazon MQ, dù SQS rẻ và dễ hơn.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Decouple", "buffer requests during traffic spikes", "no messages lost" → <b>SQS</b> giữa hai tầng.</li>
<li>"One event must be delivered to multiple independent consumers" → <b>SNS topic + nhiều SQS queue</b> (fan-out).</li>
<li>"Each subscriber only needs some of the messages" → <b>SNS message filtering</b> (filter policy).</li>
<li>"Processed exactly once, in order" → <b>SQS FIFO</b>.</li>
<li>"Messages that repeatedly fail must be isolated for analysis" → <b>dead-letter queue</b>.</li>
<li>"Reduce the number of empty receives / SQS cost" → <b>long polling</b>.</li>
<li>"Scale workers based on demand" → Auto Scaling theo <b>độ dài hàng đợi SQS</b> (backlog per instance).</li>
<li>"Migrate an on-premises broker using JMS/AMQP with minimal code changes" → <b>Amazon MQ</b>.</li>
</ul></div>
`,
    summary: [
      "SQS = queue (pull, một consumer xử lý mỗi message, lưu tới 14 ngày); SNS = pub/sub (push, mọi subscriber nhận, không lưu).",
      "Visibility timeout (mặc định 30 giây, tối đa 12 giờ) phải dài hơn thời gian xử lý, nếu không message bị xử lý trùng.",
      "Standard: thông lượng gần như không giới hạn, at-least-once, thứ tự best-effort. FIFO: đúng thứ tự theo message group, exactly-once, thông lượng có giới hạn.",
      "Dead-letter queue nhận message thất bại quá maxReceiveCount lần; long polling (tối đa 20 giây) giảm lần gọi rỗng và chi phí.",
      "Fan-out: một SNS topic đẩy tới nhiều SQS queue; dùng filter policy để mỗi subscriber chỉ nhận phần mình cần.",
      "Scale worker theo số message chờ trong hàng đợi (backlog per instance); Lambda tự poll và tự scale qua event source mapping.",
      "Amazon MQ (ActiveMQ, RabbitMQ) dành cho việc di chuyển ứng dụng dùng JMS/AMQP/MQTT mà không viết lại code."
    ],
    terms: [
      ["queue", "hàng đợi: mỗi message do một consumer xử lý"],
      ["publish/subscribe (pub/sub)", "phát–đăng ký: một message tới mọi bên đăng ký"],
      ["visibility timeout", "thời gian message bị ẩn với consumer khác sau khi được nhận"],
      ["long polling", "consumer chờ (tối đa 20 giây) đến khi có message"],
      ["dead-letter queue (DLQ)", "hàng đợi chứa message xử lý thất bại nhiều lần"],
      ["FIFO queue", "hàng đợi giữ đúng thứ tự, không trùng lặp"],
      ["at-least-once delivery", "giao ít nhất một lần (có thể trùng)"],
      ["exactly-once processing", "xử lý đúng một lần"],
      ["fan-out", "một message được nhân ra cho nhiều đích"],
      ["filter policy", "điều kiện lọc message của một subscription SNS"],
      ["idempotent", "xử lý lặp lại nhiều lần vẫn cho cùng kết quả"],
      ["message broker", "phần mềm trung gian chuyển message (ActiveMQ, RabbitMQ)"]
    ]
  },
  // ───────────────────────── 2-3 ─────────────────────────
  {
    id: "2-3",
    module: 2,
    title: "Event-driven và điều phối workflow: Amazon EventBridge, AWS Step Functions, Amazon AppFlow",
    mins: 20,
    goals: [
      "Hiểu kiến trúc event-driven (hướng sự kiện) và ba vai: producer, router, consumer",
      "Dùng EventBridge để định tuyến sự kiện theo nội dung, chạy theo lịch và nhận sự kiện từ SaaS",
      "Phân biệt orchestration (Step Functions) với choreography (event), Standard với Express Workflows",
      "Chọn đúng giữa SQS, SNS, EventBridge và Step Functions",
      "Biết Amazon AppFlow dùng để đồng bộ dữ liệu với ứng dụng SaaS"
    ],
    html: `
<h3>Kiến trúc event-driven là gì?</h3>
<p><b>Event</b> (sự kiện) là một bản ghi "điều gì đó vừa xảy ra": đơn hàng được tạo, file được tải lên S3, instance EC2 đổi trạng thái. Trong kiến trúc <b>event-driven</b>, các dịch vụ không gọi thẳng nhau; chúng <b>phát</b> sự kiện và <b>phản ứng</b> với sự kiện:</p>
<div class="flow"><span>Producer (phát sự kiện)</span><span>Router (SNS topic, EventBridge event bus)</span><span>Consumer (Lambda, SQS, Step Functions…)</span></div>
<p>Producer không biết ai sẽ tiêu thụ sự kiện, nên thêm consumer mới không cần sửa producer. Hệ thống chỉ chạy (và chỉ tốn tiền) khi có sự kiện, hợp với serverless. Đổi lại, luồng xử lý là <b>bất đồng bộ</b> và nhất quán dữ liệu là <i>eventual</i> (sau một lúc mới khớp).</p>
<p>Nhiều dịch vụ AWS tự phát sự kiện mà bạn không cần viết code: <b>S3 Event Notifications</b> (object mới → Lambda/SQS/SNS/EventBridge), DynamoDB Streams, thay đổi trạng thái EC2, kết quả của AWS Backup, cảnh báo của AWS Health…</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>EventBridge</b> giống tổng đài bưu điện: thư (sự kiện) tới, nhân viên đọc nội dung trên phong bì rồi chia về đúng hộp thư theo quy tắc. <b>Step Functions</b> giống người quản lý dự án cầm một sơ đồ quy trình: gọi từng người làm từng bước, chờ kết quả, bước nào lỗi thì cho làm lại hoặc rẽ sang nhánh xử lý sự cố.</p>
</div>

<h3>Amazon EventBridge: bộ định tuyến sự kiện</h3>
<ul>
<li><b>Event bus</b>: nơi nhận sự kiện và chuyển tới 0 hoặc nhiều đích. Mỗi account có sẵn <i>default event bus</i> nhận sự kiện từ các dịch vụ AWS; bạn tạo <i>custom event bus</i> cho ứng dụng riêng, và <i>partner event source</i> để nhận sự kiện từ SaaS (Zendesk, Datadog, Shopify…).</li>
<li><b>Rule</b>: so sự kiện với một <b>event pattern</b> (lọc theo nội dung JSON, ví dụ <code>source = "banhngon.orders"</code> và <code>amount > 2000000</code>) rồi gửi tới <b>target</b>: Lambda, SQS, SNS, Step Functions, ECS task, API bên ngoài (API destinations), event bus ở account/Region khác…</li>
<li><b>Archive và replay</b>: lưu trữ sự kiện và phát lại sau vào event bus, hữu ích khi sửa xong lỗi hoặc thử consumer mới.</li>
<li><b>Schema registry</b>: lưu cấu trúc sự kiện để sinh code.</li>
<li><b>EventBridge Scheduler</b>: bộ lập lịch serverless, tạo lịch <b>một lần</b> hoặc <b>lặp lại</b> (biểu thức cron/rate) để gọi dịch vụ AWS. Đây là câu trả lời cho "chạy một job mỗi đêm mà không cần máy chủ cron".</li>
<li><b>EventBridge Pipes</b>: nối <b>điểm-tới-điểm</b> từ một nguồn (SQS, Kinesis, DynamoDB Streams…) tới một đích, có lọc và làm giàu dữ liệu tuỳ chọn, không cần viết Lambda "keo dán".</li>
</ul>

<h3>SNS hay EventBridge?</h3>
<table><tr><th></th><th>Amazon SNS</th><th>Amazon EventBridge</th></tr>
<tr><td>Thế mạnh</td><td>Fan-out thông lượng rất cao, độ trễ thấp; gửi email/SMS/mobile push</td><td>Định tuyến theo <b>nội dung</b> sự kiện, nhiều rule; sự kiện từ <b>dịch vụ AWS và SaaS</b></td></tr>
<tr><td>Lọc</td><td>Filter policy trên thuộc tính/nội dung message</td><td>Event pattern phong phú trên toàn bộ JSON</td></tr>
<tr><td>Tính năng riêng</td><td>FIFO topic</td><td>Archive/replay, schema registry, Scheduler, cross-account bus</td></tr>
<tr><td>Chọn khi</td><td>"notify", "fan out to many subscribers", "SMS/email"</td><td>"react to AWS service events", "SaaS partner events", "route by event content", "schedule"</td></tr></table>

<h3>AWS Step Functions: điều phối workflow</h3>
<p>Khi một nghiệp vụ gồm nhiều bước <b>có thứ tự, có rẽ nhánh, cần retry và cần biết đang ở bước nào</b>, đừng xâu chuỗi Lambda gọi Lambda. Dùng <b>AWS Step Functions</b>: bạn mô tả một <b>state machine</b> bằng Amazon States Language (JSON), Step Functions lần lượt gọi các dịch vụ, giữ trạng thái và ghi lại lịch sử từng bước.</p>
<ul>
<li>Các loại state: <b>Task</b> (gọi Lambda, ECS/Fargate, AWS Batch, DynamoDB, SNS, SQS, Glue, SageMaker AI… qua tích hợp sẵn), <b>Choice</b> (rẽ nhánh), <b>Parallel</b> (chạy song song), <b>Map</b> (lặp trên danh sách; Distributed Map xử lý song song quy mô lớn dữ liệu trong S3), <b>Wait</b> (chờ), <b>Retry/Catch</b> (thử lại với backoff, bắt lỗi).</li>
<li><b>Chờ con người phê duyệt</b>: mẫu callback với <i>task token</i>: workflow dừng lại cho đến khi một hệ thống bên ngoài gửi token trở lại.</li>
<li>Thay cho việc tự viết code quản lý trạng thái, timeout, retry → ít vận hành, dễ quan sát bằng sơ đồ trực quan.</li>
</ul>
<table><tr><th></th><th>Standard Workflows</th><th>Express Workflows</th></tr>
<tr><td>Thời gian chạy tối đa</td><td><b>1 năm</b></td><td><b>5 phút</b></td></tr>
<tr><td>Ngữ nghĩa thực thi</td><td><b>Exactly-once</b></td><td>At-least-once (bất đồng bộ), at-most-once (đồng bộ)</td></tr>
<tr><td>Tính tiền</td><td>Theo số lần chuyển state</td><td>Theo số lần chạy, thời lượng, bộ nhớ</td></tr>
<tr><td>Dùng cho</td><td>Quy trình dài, cần kiểm toán, thao tác không idempotent (thanh toán), chờ phê duyệt</td><td>Xử lý sự kiện khối lượng rất lớn, ngắn (IoT, streaming, backend mobile)</td></tr></table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Quy trình đơn bánh cưới của BánhNgon: (1) giữ tiền cọc, (2) kiểm tra lịch thợ bánh, (3) chờ quản lý cửa hàng duyệt mẫu trong tối đa 2 ngày, (4) nếu duyệt thì xếp lịch làm, nếu từ chối thì hoàn cọc. Minh dựng một <b>Standard Workflow</b>: mỗi bước là một Lambda, bước (3) dùng callback với task token, bước (1) có Retry 3 lần với backoff, và nhánh Catch gọi "hoàn cọc" khi có lỗi. Không dòng code nào phải tự lưu "đơn đang ở bước mấy".</p>
<p>Còn việc "mỗi sáng 6 giờ gửi báo cáo tồn kho" thì chỉ cần một lịch trong <b>EventBridge Scheduler</b> gọi Lambda.</p>
</div>

<h3>Orchestration và choreography</h3>
<p><b>Orchestration</b> (điều phối tập trung): có một "nhạc trưởng" (Step Functions) biết toàn bộ quy trình và gọi từng bước. Dễ theo dõi, dễ xử lý lỗi và bù trừ (mẫu <i>saga</i>: mỗi bước có một bước hoàn tác). Hợp với quy trình nghiệp vụ trong một phạm vi rõ ràng.</p>
<p><b>Choreography</b> (tự phối hợp): không ai chỉ huy, mỗi dịch vụ nghe sự kiện và tự phản ứng (EventBridge, SNS). Tách rời tối đa, hợp khi nhiều nhóm/miền nghiệp vụ độc lập, nhưng khó nhìn thấy toàn cảnh.</p>

<h3>Chọn dịch vụ tích hợp nào?</h3>
<table><tr><th>Yêu cầu trong đề</th><th>Dịch vụ</th></tr>
<tr><td>Bộ đệm giữa hai thành phần, worker lấy việc về xử lý</td><td>Amazon SQS</td></tr>
<tr><td>Một message tới nhiều bên; gửi email/SMS</td><td>Amazon SNS</td></tr>
<tr><td>Phản ứng với sự kiện của dịch vụ AWS/SaaS, lọc theo nội dung, lịch chạy</td><td>Amazon EventBridge</td></tr>
<tr><td>Nhiều bước có thứ tự, rẽ nhánh, retry, chờ phê duyệt, theo dõi trạng thái</td><td>AWS Step Functions</td></tr>
<tr><td>Ứng dụng cũ dùng JMS/AMQP/MQTT</td><td>Amazon MQ</td></tr>
<tr><td>Đồng bộ dữ liệu SaaS ↔ AWS không viết code</td><td>Amazon AppFlow</td></tr>
<tr><td>Luồng dữ liệu real-time, nhiều consumer đọc lại được</td><td>Amazon Kinesis Data Streams</td></tr></table>

<h3>Amazon AppFlow: nối SaaS với AWS</h3>
<p><b>Amazon AppFlow</b> là dịch vụ tích hợp được quản lý hoàn toàn để trao đổi dữ liệu an toàn giữa các ứng dụng <b>SaaS</b> (Salesforce, SAP, Slack, ServiceNow, Google Analytics…) và các dịch vụ AWS như <b>Amazon S3</b> và <b>Amazon Redshift</b>, cấu hình bằng vài cú nhấp, không cần viết và vận hành code kết nối. Một <i>flow</i> chạy theo yêu cầu, theo lịch, hoặc khi có sự kiện ở phía SaaS; có thể lọc, ánh xạ trường và kiểm tra dữ liệu trên đường đi.</p>
<p>Đừng nhầm với <b>AWS DataSync</b> (chuyển file giữa kho lưu trữ on-premises và AWS) hay <b>AWS Glue</b> (ETL cho data lake) hay <b>AWS Transfer Family</b> (máy chủ SFTP/FTPS được quản lý).</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>"Lambda gọi Lambda gọi Lambda" để làm quy trình nhiều bước là thiết kế tồi → <b>Step Functions</b>.</li>
<li>Quy trình có bước chờ người duyệt nhiều giờ/ngày → <b>Standard</b> Workflow (Express chỉ chạy tối đa 5 phút và không hỗ trợ callback).</li>
<li>"Chạy theo lịch" → EventBridge Scheduler (hoặc scheduled rule), không cần EC2 chạy cron.</li>
<li>Sự kiện từ <b>SaaS của bên thứ ba</b> → EventBridge partner event source; <b>dữ liệu/bản ghi</b> từ SaaS về S3 → AppFlow.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Coordinate multiple Lambda functions / steps with error handling and retries" → <b>Step Functions</b>.</li>
<li>"Human approval", "long-running", "audit history" → <b>Step Functions Standard</b>.</li>
<li>"High-volume, short-duration event processing" → <b>Express Workflows</b>.</li>
<li>"Trigger when an EC2 instance changes state / an AWS API call happens" → <b>EventBridge rule</b>.</li>
<li>"Ingest events from a SaaS partner" → <b>EventBridge partner event bus</b>.</li>
<li>"Run every night at 01:00, serverless" → <b>EventBridge Scheduler → Lambda/Step Functions/ECS task</b>.</li>
<li>"Transfer Salesforce data to S3 on a schedule with no code" → <b>Amazon AppFlow</b>.</li>
<li>"Process a file as soon as it is uploaded" → <b>S3 Event Notifications → Lambda (hoặc SQS)</b>.</li>
</ul></div>
`,
    summary: [
      "Event-driven: producer phát sự kiện, router (SNS, EventBridge) phân phối, consumer tự phản ứng; các bên không biết nhau.",
      "EventBridge định tuyến theo nội dung sự kiện từ dịch vụ AWS, ứng dụng riêng và SaaS; có archive/replay, Scheduler (lịch một lần hoặc lặp lại) và Pipes (điểm-tới-điểm).",
      "SNS mạnh về fan-out thông lượng cao và thông báo; EventBridge mạnh về lọc, tích hợp AWS/SaaS và lập lịch.",
      "Step Functions điều phối quy trình nhiều bước: rẽ nhánh, song song, retry, catch, chờ phê duyệt, có lịch sử thực thi.",
      "Standard Workflows chạy tối đa 1 năm, exactly-once; Express Workflows tối đa 5 phút, cho khối lượng sự kiện lớn.",
      "Orchestration = có nhạc trưởng (Step Functions); choreography = các dịch vụ tự nghe sự kiện (EventBridge/SNS).",
      "Amazon AppFlow đồng bộ dữ liệu giữa SaaS (Salesforce…) và AWS (S3, Redshift) mà không cần viết code."
    ],
    terms: [
      ["event-driven architecture", "kiến trúc hướng sự kiện"],
      ["event bus", "kênh nhận và định tuyến sự kiện của EventBridge"],
      ["event pattern", "mẫu lọc sự kiện theo nội dung"],
      ["rule / target", "quy tắc khớp sự kiện / đích nhận sự kiện"],
      ["archive and replay", "lưu trữ sự kiện và phát lại sau"],
      ["state machine", "máy trạng thái: định nghĩa workflow của Step Functions"],
      ["orchestration", "điều phối tập trung bởi một thành phần chỉ huy"],
      ["choreography", "các dịch vụ tự phối hợp qua sự kiện"],
      ["Standard / Express Workflows", "hai loại workflow: dài, exactly-once / ngắn, khối lượng lớn"],
      ["task token (callback)", "mã để workflow tạm dừng chờ hệ thống ngoài trả lời"],
      ["SaaS", "phần mềm dạng dịch vụ của bên thứ ba"],
      ["saga pattern", "chuỗi giao dịch có bước bù trừ khi lỗi"]
    ]
  },
  // ───────────────────────── 2-4 ─────────────────────────
  {
    id: "2-4",
    module: 2,
    title: "API và serverless: Amazon API Gateway, AWS Lambda và các mẫu kiến trúc serverless",
    mins: 24,
    goals: [
      "Chọn đúng loại API của API Gateway (REST, HTTP, WebSocket) và loại endpoint",
      "Dùng throttling, usage plan, caching và stage để bảo vệ và quản lý API",
      "Nắm giới hạn và mô hình gọi của Lambda (đồng bộ, bất đồng bộ, event source mapping) cùng cách xử lý lỗi của từng mô hình",
      "Điều khiển concurrency của Lambda: reserved và provisioned concurrency",
      "Nhận ra khi nào serverless phù hợp và khi nào không"
    ],
    html: `
<h3>Serverless nghĩa là gì với một kiến trúc sư?</h3>
<p><b>Serverless</b> không có nghĩa là không có máy chủ, mà là <b>bạn không quản lý máy chủ</b>: không chọn instance, không vá hệ điều hành, dịch vụ tự co giãn (kể cả về 0), sẵn sàng cao được tích hợp sẵn và bạn trả tiền theo mức dùng. Bộ serverless cốt lõi của SAA: <b>AWS Lambda</b> và <b>AWS Fargate</b> (tính toán), <b>Amazon API Gateway</b> (API), <b>Amazon S3</b> (lưu trữ), <b>Amazon DynamoDB</b> và <b>Aurora Serverless</b> (dữ liệu), <b>SQS, SNS, EventBridge, Step Functions</b> (tích hợp).</p>
<p>Trong đề, serverless thường là đáp án khi thấy "LEAST operational overhead", "unpredictable/spiky traffic", "pay only when used", "no servers to manage".</p>

<h3>Amazon API Gateway: cửa trước của backend</h3>
<p>API Gateway tạo, công bố và quản lý API ở mọi quy mô. Nó đứng trước Lambda, dịch vụ HTTP bất kỳ, hoặc gọi thẳng dịch vụ AWS (ví dụ đưa request vào SQS), và lo các việc chung: xác thực, giới hạn tốc độ, cache, phiên bản, giám sát.</p>
<table><tr><th>Loại API</th><th>Đặc điểm</th><th>Chọn khi</th></tr>
<tr><td><b>REST API</b></td><td>Đầy đủ tính năng nhất: API key, usage plan, <b>per-client throttling</b>, request validation, tích hợp AWS WAF, private endpoint, <b>caching</b></td><td>Cần các tính năng quản lý API nói trên</td></tr>
<tr><td><b>HTTP API</b></td><td>Tối giản tính năng để có <b>giá thấp hơn</b> và độ trễ thấp; hỗ trợ JWT/OIDC authorizer</td><td>Proxy đơn giản tới Lambda/HTTP, ưu tiên chi phí</td></tr>
<tr><td><b>WebSocket API</b></td><td>Kết nối hai chiều giữ lâu</td><td>Chat, bảng điều khiển real-time, thông báo đẩy từ server</td></tr></table>
<p><b>Loại endpoint</b> (REST API): <b>edge-optimized</b> (qua mạng CloudFront, hợp client rải toàn cầu), <b>Regional</b> (client cùng Region, hoặc tự đặt CloudFront phía trước), <b>private</b> (chỉ truy cập được từ trong VPC qua interface VPC endpoint).</p>

<h3>Bảo vệ và quản lý API</h3>
<ul>
<li><b>Throttling</b>: mặc định mỗi account/Region được <b>10.000 request/giây</b>, burst 5.000 (chia sẻ cho mọi API). Vượt ngưỡng → trả <b>HTTP 429 Too Many Requests</b>. Có thể đặt throttle riêng theo stage/method.</li>
<li><b>Usage plan + API key</b>: quy định ai được gọi stage/method nào, với <b>throttle và quota</b> riêng cho từng API key. Dùng để chia gói (free/premium) cho khách hàng hay đối tác. API key <i>không phải</i> cơ chế xác thực.</li>
<li><b>Caching</b> (REST API): bật theo <b>stage</b>, API Gateway lưu phản hồi của backend theo TTL (mặc định <b>300 giây</b>, tối đa <b>3.600 giây</b>) → giảm số lần gọi backend và giảm độ trễ.</li>
<li><b>Stage</b> (dev, test, prod) và <b>canary release</b>: chuyển một phần nhỏ traffic sang bản mới để thử.</li>
<li><b>Xác thực</b>: IAM (SigV4), Amazon Cognito user pool, Lambda authorizer; chống tấn công web bằng AWS WAF (chi tiết ở Domain 1).</li>
<li><b>Giới hạn cần nhớ</b>: integration timeout mặc định tối đa <b>29 giây</b>, payload tối đa <b>10 MB</b>. Việc chạy lâu hơn → nhận request, trả về ngay rồi xử lý bất đồng bộ (SQS, Step Functions).</li>
</ul>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>API Gateway giống quầy lễ tân của một toà nhà: kiểm tra thẻ ra vào, không cho một vị khách chiếm hết thang máy (throttling), câu hỏi nào ai cũng hỏi thì trả lời luôn khỏi gọi lên phòng (cache), còn lại mới chuyển lên đúng phòng ban phía sau. <b>Lambda</b> giống thợ gọi theo việc: có việc thì đến, làm xong thì về, bạn trả tiền theo số việc và thời gian làm, không trả lương tháng.</p>
</div>

<h3>AWS Lambda: các giới hạn quyết định thiết kế</h3>
<table><tr><th>Thông số</th><th>Giá trị</th></tr>
<tr><td>Thời gian chạy tối đa (timeout)</td><td><b>1.800 giây (30 phút)</b>; các tài liệu cũ ghi 15 phút vì AWS đã tăng từ 15 lên 30 phút</td></tr>
<tr><td>Bộ nhớ</td><td>128 MB – <b>10.240 MB</b> (CPU tăng tỉ lệ theo bộ nhớ)</td></tr>
<tr><td>Ổ tạm <code>/tmp</code></td><td>512 MB – 10.240 MB</td></tr>
<tr><td>Payload</td><td>6 MB cho gọi đồng bộ (request và response); 1 MB cho gọi bất đồng bộ</td></tr>
<tr><td>Gói triển khai</td><td>.zip 50 MB (250 MB khi giải nén); container image tới 10 GB</td></tr>
<tr><td>Concurrency mặc định</td><td><b>1.000</b> lần chạy đồng thời mỗi Region (xin tăng được)</td></tr></table>
<p>Suy ra: việc chạy <b>lâu hơn giới hạn timeout</b>, cần GPU, hoặc cần chạy liên tục → không dùng Lambda, chuyển sang <b>Fargate/ECS</b>, <b>AWS Batch</b> hoặc EC2; hoặc chia nhỏ rồi điều phối bằng Step Functions. Lambda cũng <b>stateless</b>: dữ liệu bền phải nằm ở S3, DynamoDB, EFS…</p>

<h3>Ba mô hình gọi Lambda và cách xử lý lỗi</h3>
<table><tr><th>Mô hình</th><th>Nguồn gọi tiêu biểu</th><th>Khi lỗi</th></tr>
<tr><td><b>Đồng bộ</b> (synchronous)</td><td>API Gateway, ALB, gọi trực tiếp</td><td>Lỗi trả về cho bên gọi; bên gọi tự retry</td></tr>
<tr><td><b>Bất đồng bộ</b> (asynchronous)</td><td>S3, SNS, EventBridge</td><td>Lambda xếp sự kiện vào hàng đợi nội bộ, mặc định <b>thử lại thêm 2 lần</b>; sự kiện hỏng hẳn đưa tới <b>dead-letter queue</b> hoặc <b>on-failure destination</b></td></tr>
<tr><td><b>Event source mapping</b> (Lambda tự poll)</td><td>SQS, Kinesis, DynamoDB Streams, Amazon MQ, MSK</td><td>Lambda đọc theo <b>batch</b>; với SQS, message lỗi hiện lại sau visibility timeout và cuối cùng vào DLQ của hàng đợi</td></tr></table>
<p>Vì có retry, hàm Lambda nên <b>idempotent</b> (chạy lại không gây hậu quả, ví dụ không trừ tiền hai lần).</p>

<h3>Concurrency, cold start và kết nối database</h3>
<ul>
<li><b>Concurrency</b> = số bản hàm đang chạy cùng lúc. Hết hạn mức thì request mới bị <b>throttle</b>.</li>
<li><b>Reserved concurrency</b>: dành riêng một phần hạn mức cho một hàm, đồng thời là <b>trần</b> của hàm đó. Dùng để (1) hàm quan trọng luôn có chỗ, (2) <b>chặn</b> một hàm không nuốt hết hạn mức hoặc không làm quá tải database phía sau.</li>
<li><b>Cold start</b>: khi phải khởi tạo môi trường chạy mới, request đầu chậm hơn. <b>Provisioned concurrency</b> giữ sẵn một số môi trường đã khởi tạo → độ trễ ổn định cho API nhạy độ trễ (có phí).</li>
<li><b>Lambda + database quan hệ</b>: hàng nghìn hàm mở hàng nghìn kết nối làm cạn kết nối của RDS → đặt <b>Amazon RDS Proxy</b> ở giữa để gom và dùng chung kết nối (connection pooling).</li>
<li><b>Lambda trong VPC</b>: cần khi truy cập RDS/ElastiCache ở private subnet; muốn ra internet phải có NAT gateway, muốn tới S3/DynamoDB riêng tư dùng VPC endpoint.</li>
</ul>

<h3>Các mẫu serverless hay gặp</h3>
<table><tr><th>Mẫu</th><th>Thành phần</th></tr>
<tr><td>Web/mobile backend</td><td>S3 + CloudFront (tĩnh) → API Gateway → Lambda → DynamoDB; đăng nhập bằng Cognito</td></tr>
<tr><td>Xử lý file khi upload</td><td>S3 Event Notification → Lambda (hoặc → SQS → Lambda để có bộ đệm và retry)</td></tr>
<tr><td>Ghi nhận request khối lượng lớn</td><td>API Gateway → SQS → Lambda → database (API trả lời ngay, không mất request khi backend chậm)</td></tr>
<tr><td>Xử lý luồng</td><td>Kinesis Data Streams / DynamoDB Streams → Lambda</td></tr>
<tr><td>Job theo lịch</td><td>EventBridge Scheduler → Lambda / Step Functions / ECS task trên Fargate</td></tr>
<tr><td>Quy trình nhiều bước</td><td>Step Functions điều phối Lambda và dịch vụ AWS</td></tr></table>
<p><b>AWS Amplify</b> là bộ công cụ cho lập trình viên web/mobile: Amplify Hosting nối kho Git và tự build, deploy, host ứng dụng web mỗi lần push; phần backend của Amplify dựng sẵn xác thực, API, lưu trữ trên các dịch vụ AWS. Trong đề, Amplify là đáp án cho "nhóm front-end muốn dựng và host nhanh ứng dụng web/mobile full-stack mà ít phải tự ráp hạ tầng".</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>App đặt bánh của BánhNgon gọi API <i>/orders</i>. Ngày thường 20 request/giây, nhưng 8/3 và 20/10 vọt lên hàng nghìn. Minh dựng: API Gateway → Lambda → DynamoDB. Không có máy chủ nào chạy không tải vào ngày thường.</p>
<p>Lần đầu chạy flash sale, hàm ghi đơn vào Aurora của hệ thống kế toán bị lỗi "too many connections". Minh thêm RDS Proxy và đặt reserved concurrency cho hàm đó để không vượt sức database; phần ghi đơn thì cho API Gateway đẩy thẳng vào SQS, trả lời "đã nhận đơn" ngay, Lambda xử lý dần. API tra cứu thực đơn được bật cache 5 phút vì thực đơn ít đổi.</p>
</div>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>Job xử lý video 2 giờ → <b>không</b> phải Lambda (vượt timeout). Chọn Fargate/ECS hoặc AWS Batch.</li>
<li>API Gateway trả 504 với việc chạy lâu → vượt integration timeout; chuyển sang xử lý bất đồng bộ.</li>
<li>Provisioned concurrency (chống cold start) ≠ reserved concurrency (giữ chỗ và đặt trần).</li>
<li>Cần cache, usage plan, API key, WAF → REST API; HTTP API rẻ hơn nhưng thiếu các tính năng đó.</li>
<li>"Rate limiting per customer" → usage plan + API key, không phải Auto Scaling.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Serverless REST backend, unpredictable traffic, minimal operations" → <b>API Gateway + Lambda + DynamoDB</b>.</li>
<li>"Real-time two-way communication (chat)" → <b>API Gateway WebSocket API</b>.</li>
<li>"Reduce calls to the backend for identical requests" → <b>API Gateway caching</b>.</li>
<li>"Different request limits for different partners" → <b>usage plans + API keys</b>.</li>
<li>"Lambda exhausts database connections" → <b>RDS Proxy</b>.</li>
<li>"Latency-sensitive Lambda function, avoid cold starts" → <b>provisioned concurrency</b>.</li>
<li>"Failed asynchronous invocations must be kept for analysis" → <b>DLQ / on-failure destination</b>.</li>
<li>"Process each uploaded object" → <b>S3 event → Lambda</b>.</li>
</ul></div>
`,
    summary: [
      "Serverless = không quản lý máy chủ, tự co giãn, trả theo mức dùng: Lambda, Fargate, API Gateway, S3, DynamoDB, SQS/SNS/EventBridge/Step Functions.",
      "API Gateway: REST API (đủ tính năng: cache, usage plan, API key, WAF), HTTP API (rẻ, tối giản), WebSocket API (hai chiều).",
      "Throttling mặc định 10.000 request/giây mỗi account/Region; usage plan giới hạn theo API key; cache theo stage với TTL mặc định 300 giây.",
      "Lambda chạy tối đa 30 phút (1.800 giây), bộ nhớ tới 10.240 MB, 1.000 concurrency mặc định; việc dài hơn dùng Fargate/Batch/Step Functions.",
      "Gọi bất đồng bộ được Lambda thử lại thêm 2 lần rồi vào DLQ/on-failure destination; với SQS, Lambda tự poll theo batch.",
      "Reserved concurrency giữ chỗ và đặt trần cho hàm; provisioned concurrency giữ sẵn môi trường để tránh cold start.",
      "Lambda nói chuyện với RDS/Aurora qua RDS Proxy để không làm cạn kết nối."
    ],
    terms: [
      ["serverless", "không phải quản lý máy chủ, tự co giãn, trả theo mức dùng"],
      ["throttling", "giới hạn tốc độ request (vượt ngưỡng trả 429)"],
      ["usage plan / API key", "gói sử dụng và khoá định danh client để áp throttle, quota"],
      ["stage", "môi trường triển khai của API (dev, prod)"],
      ["integration timeout", "thời gian API Gateway chờ backend trả lời"],
      ["synchronous / asynchronous invocation", "gọi đồng bộ (chờ kết quả) / bất đồng bộ (xếp hàng, không chờ)"],
      ["event source mapping", "Lambda tự đọc từ queue/stream rồi gọi hàm theo batch"],
      ["concurrency", "số bản hàm chạy đồng thời"],
      ["reserved concurrency", "phần concurrency dành riêng và cũng là trần của một hàm"],
      ["provisioned concurrency", "môi trường chạy được khởi tạo sẵn để tránh cold start"],
      ["cold start", "độ trễ khi khởi tạo môi trường chạy mới"],
      ["on-failure destination", "đích nhận bản ghi của lần gọi bất đồng bộ thất bại"]
    ]
  },
  // ───────────────────────── 2-5 ─────────────────────────
  {
    id: "2-5",
    module: 2,
    title: "Container trên AWS: Amazon ECS, Amazon EKS, AWS Fargate, Amazon ECR",
    mins: 20,
    goals: [
      "Hiểu container giải quyết vấn đề gì và khi nào nên dùng container thay cho EC2 thuần hoặc Lambda",
      "Phân biệt Amazon ECS và Amazon EKS; chạy trên EC2 và chạy trên AWS Fargate",
      "Nắm các khái niệm ECS: task definition, task, service, task role, service auto scaling",
      "Biết các bước đưa một ứng dụng hiện có vào container",
      "Chọn đúng nền tảng tính toán cho từng yêu cầu của đề"
    ],
    html: `
<h3>Vì sao dùng container?</h3>
<p><b>Container</b> đóng gói ứng dụng cùng mọi thư viện nó cần thành một <b>image</b> chạy giống hệt nhau ở mọi nơi: máy lập trình viên, môi trường test, production, on-premises hay cloud. So với máy ảo, container nhẹ hơn (dùng chung nhân hệ điều hành), khởi động trong vài giây và xếp được nhiều container trên một máy.</p>
<p>Container là "đơn vị tự nhiên" của microservices: mỗi dịch vụ một image, deploy và scale độc lập. Nhưng khi có hàng trăm container trên hàng chục máy, cần một <b>orchestrator</b> (bộ điều phối) để quyết định container nào chạy ở đâu, khởi động lại cái chết, scale, và nối với load balancer. Trên AWS có hai orchestrator: <b>Amazon ECS</b> và <b>Amazon EKS</b>.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Container giống hộp cơm bento: mọi thứ của một suất ăn nằm gọn trong một hộp, mang đi đâu cũng ăn được. <b>ECR</b> là cái tủ để hộp. <b>ECS/EKS</b> là người quản lý căng tin: quyết định cần bao nhiêu suất, phát ở quầy nào, hộp nào đổ thì thay hộp khác. <b>Fargate</b> là dịch vụ thuê bàn theo giờ: bạn chỉ mang hộp tới, không cần mua bàn ghế (máy chủ).</p>
</div>

<h3>Amazon ECS và Amazon EKS</h3>
<table><tr><th></th><th>Amazon ECS</th><th>Amazon EKS</th></tr>
<tr><td>Bản chất</td><td>Orchestrator <b>của riêng AWS</b>, đơn giản, tích hợp sâu với IAM, ALB, CloudWatch</td><td><b>Kubernetes</b> được quản lý (chuẩn mã nguồn mở)</td></tr>
<tr><td>Chọn khi</td><td>Muốn chạy container với <b>ít công vận hành nhất</b>, không cần Kubernetes</td><td>Đã dùng Kubernetes (on-premises hoặc cloud khác), cần công cụ/API Kubernetes, muốn tránh phụ thuộc một nhà cung cấp</td></tr>
<tr><td>Control plane</td><td>AWS quản lý, không tính phí riêng</td><td>AWS chạy và scale control plane Kubernetes trên <b>nhiều AZ</b>, tự thay node control plane hỏng; có phí cho mỗi cluster</td></tr>
<tr><td>Chạy ngoài AWS</td><td>ECS Anywhere</td><td>EKS Anywhere, EKS Distro</td></tr></table>

<h3>Chạy container ở đâu: EC2 hay AWS Fargate</h3>
<p>Cả ECS và EKS đều cần "sức tính toán" để chạy container. Có hai lựa chọn chính:</p>
<table><tr><th></th><th>EC2 (tự quản lý máy)</th><th>AWS Fargate (serverless)</th></tr>
<tr><td>Bạn quản lý</td><td>Cụm EC2: chọn loại máy, vá OS, scale cả máy lẫn container</td><td>Không có máy nào: chỉ khai CPU và bộ nhớ cho từng task/pod</td></tr>
<tr><td>Tính tiền</td><td>Theo EC2 (dùng được Reserved Instances, Savings Plans, Spot)</td><td>Theo vCPU và bộ nhớ task yêu cầu, tính theo thời gian chạy (có Fargate Spot)</td></tr>
<tr><td>Chọn khi</td><td>Cần GPU hay loại máy đặc biệt, cần truy cập hệ điều hành, tải lớn ổn định muốn tối ưu chi phí</td><td>"LEAST operational overhead", tải biến động, nhóm nhỏ, job chạy theo đợt</td></tr></table>
<p><b>AWS Fargate</b> là công nghệ chạy container mà không phải quản lý máy chủ hay cụm EC2. So với Lambda: Fargate <b>không bị giới hạn thời gian chạy</b> của một hàm, chạy được mọi image container và các tiến trình chạy liên tục; Lambda thì scale nhanh hơn theo từng request và về 0 khi không có việc.</p>

<h3>Các khái niệm ECS cần thuộc</h3>
<ul>
<li><b>Task definition</b>: bản thiết kế (JSON) mô tả image, CPU/bộ nhớ, cổng, biến môi trường, volume, IAM role.</li>
<li><b>Task</b>: một bản đang chạy của task definition (một hoặc vài container).</li>
<li><b>Service</b>: giữ cho <b>N task</b> luôn chạy, tự thay task chết, đăng ký task vào target group của ALB/NLB, rải task trên nhiều AZ. Dùng cho ứng dụng chạy liên tục. Job chạy một lần thì chạy <i>standalone task</i> (ví dụ do EventBridge Scheduler kích hoạt).</li>
<li><b>Task role</b>: IAM role cấp quyền cho <b>ứng dụng trong container</b> gọi dịch vụ AWS (ví dụ đọc S3), mỗi task một role → least privilege. Khác với <b>task execution role</b>: quyền cho ECS agent kéo image từ ECR, ghi log, đọc secret.</li>
<li><b>Service auto scaling</b>: tự tăng giảm số task mong muốn của service thông qua Application Auto Scaling: target tracking (CPU, bộ nhớ, số request trên mỗi target của ALB), step scaling, scheduled, hoặc theo độ dài hàng đợi SQS.</li>
<li><b>Capacity provider</b>: chọn hạ tầng cho task (Fargate, Fargate Spot, Auto Scaling group của EC2) và để ECS tự scale cụm EC2.</li>
<li><b>Lưu trữ</b>: container là ephemeral. Dữ liệu dùng chung, bền giữa các task → <b>Amazon EFS</b> (dùng được với cả Fargate và EC2) hoặc S3.</li>
<li><b>ALB + dynamic port mapping</b>: nhiều task cùng loại chạy trên một máy với cổng khác nhau, ALB tự biết cổng của từng task; định tuyến theo path tới từng microservice.</li>
</ul>

<h3>Amazon ECR: nơi chứa image</h3>
<p><b>Amazon Elastic Container Registry (ECR)</b> là registry chứa container image được AWS quản lý: phân quyền bằng IAM, mã hoá, <b>quét lỗ hổng</b> image, <b>lifecycle policy</b> tự xoá image cũ, sao chép image sang Region/account khác (phục vụ DR và multi-Region). ECS, EKS và cả Lambda (dạng container image) đều kéo image từ ECR.</p>

<h3>Đưa ứng dụng hiện có vào container</h3>
<div class="flow"><span>Viết Dockerfile, build image</span><span>Push image lên Amazon ECR</span><span>Tạo task definition (ECS) hoặc manifest (EKS)</span><span>Chạy service trên Fargate/EC2 sau ALB</span><span>Bật service auto scaling</span></div>
<p>Những việc phải làm khi "container hoá" (thuộc chiến lược <i>replatform</i>):</p>
<ul>
<li><b>Tách state ra ngoài</b>: session → ElastiCache/DynamoDB, file → S3/EFS, log → CloudWatch Logs (container ghi ra stdout).</li>
<li><b>Cấu hình và bí mật</b> lấy từ biến môi trường, Systems Manager Parameter Store, Secrets Manager, không ghi cứng trong image.</li>
<li>Tách dần monolith thành các service nhỏ khi cần (mẫu <i>strangler</i>: ALB định tuyến từng path sang service mới).</li>
</ul>
<p>Ứng dụng đã có sẵn image Docker hoặc manifest Kubernetes thì việc lên AWS càng đơn giản: "đã chạy Kubernetes on-premises, muốn ít thay đổi nhất" → EKS; "có Docker Compose/ image, không cần Kubernetes" → ECS trên Fargate.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hệ thống quản lý cửa hàng của BánhNgon là một ứng dụng Java nguyên khối chạy trên 6 EC2, mỗi lần deploy mất cả buổi tối. Minh đóng gói nó thành image, đẩy lên ECR và chạy bằng một ECS service trên Fargate sau ALB, 2 task ở mỗi AZ. Session chuyển sang ElastiCache, file hoá đơn chuyển sang S3. Service auto scaling giữ CPU trung bình 60%.</p>
<p>Sau đó nhóm tách dần chức năng "khuyến mãi" thành service riêng với task role chỉ được đọc bảng DynamoDB khuyến mãi; ALB chuyển path <i>/promo/*</i> sang service mới. Job đối soát cuối ngày chạy 50 phút là một standalone task trên Fargate do EventBridge Scheduler gọi.</p>
</div>

<h3>Chọn nền tảng tính toán</h3>
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Code ngắn chạy theo sự kiện, trong giới hạn timeout của Lambda, tải thất thường</td><td>AWS Lambda</td></tr>
<tr><td>Container, không muốn quản lý máy chủ</td><td>ECS (hoặc EKS) trên <b>Fargate</b></td></tr>
<tr><td>Đang dùng Kubernetes, cần giữ công cụ và manifest</td><td><b>Amazon EKS</b></td></tr>
<tr><td>Container cần GPU/loại máy riêng, hoặc tải lớn ổn định cần tối ưu giá</td><td>ECS/EKS trên EC2</td></tr>
<tr><td>Job batch hàng loạt, xếp hàng và ưu tiên</td><td>AWS Batch (chạy trên ECS/Fargate/EC2)</td></tr>
<tr><td>Ứng dụng cũ cần toàn quyền hệ điều hành, không đóng gói được</td><td>Amazon EC2 + Auto Scaling</td></tr>
<tr><td>Web app chuẩn, muốn AWS dựng hộ hạ tầng</td><td>AWS Elastic Beanstalk</td></tr></table>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>Fargate <b>không phải</b> orchestrator: nó là nơi chạy; bạn vẫn chọn ECS hay EKS để điều phối.</li>
<li>Cấp quyền S3 cho container bằng <b>task role</b>, không phải instance profile của EC2 (mọi container trên máy sẽ dùng chung) và càng không phải access key trong image.</li>
<li>"Minimal operational overhead" + container → Fargate; "need Kubernetes" → EKS, đừng chọn ECS chỉ vì đơn giản.</li>
<li>Task Fargate cần lưu file dùng chung và bền → EFS, không phải EBS của máy chủ (không có máy chủ nào của bạn).</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Run containers without managing servers or clusters" → <b>AWS Fargate</b>.</li>
<li>"Existing Kubernetes workloads, keep using open-source tooling" → <b>Amazon EKS</b>.</li>
<li>"Simplest way to orchestrate Docker containers on AWS" → <b>Amazon ECS</b>.</li>
<li>"Each microservice needs its own AWS permissions" → <b>IAM role cho từng task (task role)</b>.</li>
<li>"Store and scan container images" → <b>Amazon ECR</b>.</li>
<li>"Long-running batch job (hours) in a container, serverless" → <b>ECS task trên Fargate</b> (không phải Lambda).</li>
<li>"Containers share persistent files across AZs" → <b>Amazon EFS</b>.</li>
<li>"Route /api/users and /api/orders to different services" → <b>ALB path-based routing</b> tới từng ECS service.</li>
</ul></div>
`,
    summary: [
      "Container đóng gói ứng dụng thành image chạy giống nhau ở mọi nơi; phù hợp microservices và cần orchestrator để điều phối.",
      "ECS: orchestrator riêng của AWS, đơn giản nhất. EKS: Kubernetes được quản lý, chọn khi đã dùng hoặc cần Kubernetes.",
      "Fargate chạy container không cần quản lý máy chủ (ít vận hành nhất); chạy trên EC2 khi cần GPU, quyền hệ điều hành hoặc tối ưu giá cho tải ổn định.",
      "ECS: task definition → task → service (giữ N task, gắn ALB, rải nhiều AZ); service auto scaling dùng Application Auto Scaling.",
      "Task role cấp quyền AWS cho ứng dụng trong từng task; task execution role cho ECS kéo image và ghi log.",
      "ECR lưu, quét và sao chép image; dữ liệu bền của container nằm ở EFS/S3.",
      "Container hoá ứng dụng: build image, push ECR, tách state và cấu hình ra ngoài, chạy service sau ALB."
    ],
    terms: [
      ["container image", "gói chứa ứng dụng và mọi phụ thuộc, dùng để tạo container"],
      ["orchestration (container)", "điều phối container: lập lịch, scale, thay thế"],
      ["task definition", "bản mô tả cách chạy container trong ECS"],
      ["ECS service", "thành phần giữ đủ số task luôn chạy"],
      ["task role", "IAM role của ứng dụng trong một task"],
      ["task execution role", "IAM role để ECS kéo image, ghi log"],
      ["launch type / capacity provider", "hạ tầng chạy task: Fargate hoặc EC2"],
      ["Kubernetes", "hệ thống điều phối container mã nguồn mở"],
      ["control plane", "phần điều khiển của cluster"],
      ["container registry", "kho lưu container image"],
      ["replatform", "đưa lên cloud với một số tối ưu, không viết lại"]
    ]
  },
  // ───────────────────────── 2-6 ─────────────────────────
  {
    id: "2-6",
    module: 2,
    title: "Cân bằng tải và tự co giãn: Elastic Load Balancing và Amazon EC2 Auto Scaling",
    mins: 26,
    goals: [
      "Chọn đúng loại load balancer: ALB, NLB, GWLB",
      "Hiểu health check, cross-zone load balancing, deregistration delay và sticky sessions",
      "Cấu hình Auto Scaling group: launch template, min/max/desired, nhiều AZ, health check",
      "Chọn đúng scaling policy: target tracking, step, scheduled, predictive",
      "Dùng lifecycle hook, warm pool và instance refresh đúng lúc"
    ],
    html: `
<h3>Cặp đôi làm nên tầng ứng dụng co giãn</h3>
<p><b>Elastic Load Balancing (ELB)</b> nhận request và chia cho nhiều target khoẻ mạnh ở nhiều AZ. <b>Amazon EC2 Auto Scaling</b> giữ đúng số instance cần thiết: thay máy hỏng, thêm máy khi tải tăng, bớt máy khi tải giảm. Ghép hai dịch vụ lại, tầng ứng dụng vừa <b>scalable</b> vừa <b>highly available</b>: instance do Auto Scaling khởi chạy được tự động đăng ký vào target group, instance bị thu hồi được tự động gỡ ra.</p>
<div class="flow"><span>Client</span><span>Load balancer (node ở mỗi AZ)</span><span>Target group + health check</span><span>Auto Scaling group trải trên nhiều AZ</span></div>

<h3>Ba loại load balancer</h3>
<table><tr><th></th><th>Application Load Balancer (ALB)</th><th>Network Load Balancer (NLB)</th><th>Gateway Load Balancer (GWLB)</th></tr>
<tr><td>Tầng OSI</td><td><b>Tầng 7</b> (HTTP, HTTPS, gRPC, WebSocket)</td><td><b>Tầng 4</b> (TCP, UDP, TLS)</td><td><b>Tầng 3</b> (mọi gói IP)</td></tr>
<tr><td>Thế mạnh</td><td>Định tuyến theo <b>nội dung</b>: path, host, header, query string, method; redirect; xác thực người dùng (OIDC, Cognito); gắn AWS WAF</td><td>Hàng <b>triệu request/giây</b>, độ trễ cực thấp; <b>IP tĩnh</b> mỗi AZ (gắn được Elastic IP); giữ IP nguồn của client</td><td>Triển khai, scale đội <b>thiết bị ảo</b> của bên thứ ba: firewall, IDS/IPS, deep packet inspection; dùng giao thức GENEVE cổng 6081</td></tr>
<tr><td>Target</td><td>Instance, địa chỉ IP, <b>Lambda function</b></td><td>Instance, địa chỉ IP, một ALB</td><td>Instance, địa chỉ IP của appliance</td></tr>
<tr><td>Chọn khi</td><td>Web, API, microservices, container</td><td>Giao thức không phải HTTP, game, IoT, cần IP cố định để đối tác whitelist, làm cửa vào cho PrivateLink</td><td>Mọi traffic phải đi qua thiết bị kiểm tra của hãng thứ ba</td></tr></table>
<p><b>Classic Load Balancer</b> là thế hệ cũ, không chọn cho thiết kế mới.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>ALB</b> là lễ tân biết đọc: nhìn nội dung yêu cầu rồi chỉ sang đúng phòng ("/api sang phòng A, /images sang phòng B"). <b>NLB</b> là cổng soát vé tốc độ cao: không đọc nội dung, chỉ chuyển người thật nhanh, và cổng luôn ở một địa chỉ cố định. <b>GWLB</b> là trạm kiểm tra an ninh: mọi kiện hàng phải đi qua máy soi của hãng bảo vệ rồi mới được vào.</p>
</div>

<h3>Những thiết lập ELB hay bị hỏi</h3>
<ul>
<li><b>Health check</b>: load balancer định kỳ kiểm tra từng target (ví dụ <code>GET /health</code> trả 200) và chỉ gửi traffic tới target khoẻ. Đường dẫn health check nên kiểm tra được các phụ thuộc quan trọng của ứng dụng.</li>
<li><b>Nhiều AZ</b>: AWS khuyến nghị bật nhiều AZ cho mọi load balancer; với ALB bắt buộc <b>ít nhất 2 AZ</b>.</li>
<li><b>Cross-zone load balancing</b>: mỗi node chia traffic cho target ở <i>mọi</i> AZ. ALB: <b>luôn bật</b> ở mức load balancer. NLB và GWLB: <b>mặc định tắt</b> (bật được). Khi tắt mà số target giữa các AZ lệch nhau, target ở AZ ít máy bị dồn tải.</li>
<li><b>Deregistration delay</b> (connection draining): khi target bị gỡ, load balancer chờ các request dang dở hoàn tất (mặc định <b>300 giây</b>) trước khi cắt. Giảm xuống nếu request ngắn để scale in nhanh hơn.</li>
<li><b>Sticky sessions</b>: ALB dùng cookie để ghim phiên người dùng vào một target; client phải hỗ trợ cookie.</li>
<li><b>Internet-facing</b> và <b>internal</b>: load balancer công khai nằm ở public subnet, target vẫn ở private subnet; load balancer nội bộ đứng giữa tầng web và tầng app.</li>
<li><b>HTTPS</b>: gắn chứng chỉ ACM lên listener để kết thúc TLS tại load balancer; ALB dùng SNI phục vụ nhiều tên miền trên một listener.</li>
<li>ALB thêm header <b>X-Forwarded-For</b> chứa IP thật của client.</li>
</ul>

<h3>Auto Scaling group (ASG)</h3>
<ul>
<li><b>Launch template</b>: khuôn tạo instance (AMI, loại instance, key pair, security group, user data, IAM role). AWS khuyến nghị dùng launch template; launch configuration là kiểu cũ và thiếu nhiều tính năng.</li>
<li><b>Minimum / maximum / desired capacity</b>: ASG luôn giữ số instance bằng desired, trong khoảng [min, max].</li>
<li><b>Nhiều AZ</b>: chọn subnet ở ≥ 2 AZ; ASG tự cân bằng số instance giữa các AZ và khởi chạy bù ở AZ khác khi một AZ gặp sự cố.</li>
<li><b>Health check</b>: ASG luôn dùng status check của EC2; nên <b>bật thêm health check của ELB</b> để ASG thay cả những máy "còn chạy nhưng ứng dụng đã treo". Instance không khoẻ bị terminate và thay mới.</li>
<li><b>Health check grace period</b>: thời gian cho instance mới khởi động trước khi bị xét sức khoẻ (mặc định 300 giây khi tạo ASG bằng console).</li>
<li><b>Mixed instances</b>: một ASG kết hợp nhiều loại instance, On-Demand và Spot để giảm chi phí mà vẫn đủ công suất.</li>
</ul>

<h3>Scaling policy: chọn kiểu nào?</h3>
<table><tr><th>Kiểu</th><th>Cách hoạt động</th><th>Từ khoá trong đề</th></tr>
<tr><td><b>Target tracking</b></td><td>Giữ một chỉ số quanh giá trị đích (CPU trung bình 50%, số request trên mỗi target của ALB…), giống máy điều nhiệt. Đơn giản nhất, AWS khuyến nghị</td><td>"maintain average CPU at 60%", "simplest"</td></tr>
<tr><td><b>Step scaling</b></td><td>Theo CloudWatch alarm, mức vượt ngưỡng càng lớn thì thêm càng nhiều máy</td><td>"add 2 instances at 70%, 4 at 90%"</td></tr>
<tr><td><b>Simple scaling</b></td><td>Một alarm → một hành động, rồi chờ <b>cooldown</b> (mặc định 300 giây). Kiểu cũ</td><td>ít khi là đáp án tốt nhất</td></tr>
<tr><td><b>Scheduled scaling</b></td><td>Đổi min/max/desired theo lịch biết trước</td><td>"every weekday at 9 AM", "known event"</td></tr>
<tr><td><b>Predictive scaling</b></td><td>Phân tích lịch sử tải để phát hiện chu kỳ ngày/tuần và <b>tăng máy trước</b> khi tải lên</td><td>"cyclical / recurring pattern", "instances take a long time to initialize"</td></tr></table>
<p>Kết hợp được: scheduled hoặc predictive lo phần biết trước, target tracking lo phần bất ngờ. Với đội worker đọc hàng đợi, scale theo <b>backlog per instance</b> của SQS (bài 2-2).</p>

<h3>Tinh chỉnh vòng đời instance</h3>
<ul>
<li><b>Lifecycle hook</b>: giữ instance ở trạng thái chờ khi vừa launch hoặc trước khi terminate để chạy việc riêng (tải dữ liệu, đăng ký với hệ thống ngoài, đẩy log lên S3 trước khi máy bị xoá). Timeout mặc định 1 giờ.</li>
<li><b>Warm pool</b>: một nhóm instance <b>đã khởi tạo sẵn</b> (thường ở trạng thái stopped) đứng cạnh ASG, giúp ứng dụng khởi động rất lâu vẫn scale out nhanh mà không phải trả tiền chạy thừa máy.</li>
<li><b>Instance refresh</b>: thay lần lượt toàn bộ instance bằng phiên bản launch template/AMI mới, vẫn giữ tỉ lệ máy khoẻ tối thiểu (cập nhật kiểu <i>immutable</i>).</li>
<li><b>Termination policy</b> và <b>scale-in protection</b>: chọn máy nào bị thu hồi trước, hoặc bảo vệ máy đang xử lý việc dài.</li>
<li><b>Default instance warmup</b>: thời gian để chỉ số của máy mới ổn định trước khi tính vào quyết định scale.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Trang đặt bánh của BánhNgon có ba kiểu tải: (1) sáng thứ Hai nào cũng đông vì khách đặt bánh cho cả tuần, (2) các đợt khuyến mãi báo trước, (3) thỉnh thoảng một video TikTok làm traffic tăng gấp 5 không báo trước. Minh dùng predictive scaling cho (1), scheduled scaling nâng min trước giờ mở khuyến mãi cho (2), và target tracking "50 request mỗi target" cho (3).</p>
<p>Ứng dụng Java khởi động mất 6 phút, nên Minh thêm warm pool để máy mới vào việc trong chưa đầy một phút. Health check của ELB được bật trên ASG sau lần một máy bị treo JVM mà EC2 vẫn báo "running". Trước khi máy bị thu hồi, lifecycle hook đẩy log lên S3.</p>
</div>

<h3>Scaling cho các tầng khác</h3>
<p><b>AWS Auto Scaling / Application Auto Scaling</b> áp dụng cùng ý tưởng cho tài nguyên không phải EC2: số task của ECS service, read/write capacity của DynamoDB, số Aurora Replica, provisioned concurrency của Lambda… Database quan hệ scale đọc bằng read replica, scale ghi bằng instance lớn hơn; Aurora Serverless tự điều chỉnh công suất. Chi tiết ở bài 2-7 và Domain 3.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>Cần <b>IP tĩnh</b> cho load balancer → NLB (hoặc Global Accelerator đứng trước ALB). ALB không có IP cố định.</li>
<li>Định tuyến theo URL path/host → ALB. NLB không hiểu HTTP.</li>
<li>Máy "unhealthy" với ALB nhưng ASG không thay → chưa bật <b>ELB health check</b> trên ASG.</li>
<li>Máy mới bị terminate liên tục ngay khi khởi động → health check grace period quá ngắn.</li>
<li>Tải theo chu kỳ biết trước mà chỉ dùng target tracking → luôn chậm một nhịp; thêm scheduled/predictive.</li>
<li>Một ASG <b>không</b> trải qua nhiều Region; multi-Region cần ASG ở mỗi Region + Route 53/Global Accelerator.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Route based on URL path / host header", "microservices on containers" → <b>ALB</b>.</li>
<li>"Millions of requests per second", "TCP/UDP", "static IP / Elastic IP" → <b>NLB</b>.</li>
<li>"Third-party virtual firewall appliances inspect all traffic" → <b>GWLB</b>.</li>
<li>"Keep average CPU at X%" → <b>target tracking scaling</b>.</li>
<li>"Traffic increases every day at the same time" → <b>scheduled</b> hoặc <b>predictive scaling</b>.</li>
<li>"Run a script before an instance is terminated" → <b>lifecycle hook</b>.</li>
<li>"Application takes a long time to boot" → <b>warm pool</b> (hoặc AMI dựng sẵn).</li>
<li>"In-flight requests are dropped during scale in" → <b>deregistration delay</b>.</li>
<li>"Replace instances whose application failed" → ASG dùng <b>ELB health checks</b>.</li>
</ul></div>
`,
    summary: [
      "ALB (tầng 7) định tuyến theo nội dung HTTP, target gồm cả Lambda; NLB (tầng 4) cho TCP/UDP, hiệu năng cực cao, IP tĩnh; GWLB (tầng 3) cho thiết bị ảo bảo mật.",
      "Load balancer chỉ gửi traffic tới target vượt health check; ALB cần ít nhất 2 AZ; cross-zone luôn bật ở mức load balancer với ALB (có thể tắt ở mức target group), mặc định tắt với NLB/GWLB.",
      "Deregistration delay (mặc định 300 giây) cho request dang dở hoàn tất khi gỡ target.",
      "ASG dùng launch template, giữ desired trong [min, max], trải nhiều AZ; bật ELB health check để thay máy có ứng dụng treo.",
      "Target tracking là lựa chọn mặc định; scheduled cho lịch biết trước; predictive cho chu kỳ lặp lại; step khi cần phản ứng theo bậc.",
      "Lifecycle hook chạy việc riêng lúc launch/terminate; warm pool cho ứng dụng khởi động lâu; instance refresh để thay AMI.",
      "Application Auto Scaling scale ECS, DynamoDB, Aurora Replica… theo cùng nguyên tắc."
    ],
    terms: [
      ["listener", "tiến trình nghe kết nối trên một giao thức và cổng của load balancer"],
      ["target group", "nhóm đích nhận traffic, có health check riêng"],
      ["health check", "kiểm tra sức khoẻ định kỳ của target"],
      ["cross-zone load balancing", "mỗi node chia tải cho target ở mọi AZ"],
      ["deregistration delay (connection draining)", "thời gian chờ request dang dở trước khi gỡ target"],
      ["launch template", "khuôn mẫu tạo instance cho Auto Scaling group"],
      ["desired capacity", "số instance mong muốn của nhóm"],
      ["target tracking scaling", "chính sách giữ chỉ số quanh một giá trị đích"],
      ["scheduled / predictive scaling", "scale theo lịch / theo dự báo từ lịch sử"],
      ["cooldown", "thời gian chờ giữa hai lần scale của simple scaling"],
      ["lifecycle hook", "điểm dừng để chạy việc riêng khi instance launch/terminate"],
      ["warm pool", "nhóm instance khởi tạo sẵn để scale out nhanh"]
    ]
  },
  // ───────────────────────── 2-7 ─────────────────────────
  {
    id: "2-7",
    module: 2,
    title: "Giảm tải cho backend: caching, read replica, RDS Proxy, edge và các dịch vụ managed chuyên dụng",
    mins: 24,
    goals: [
      "Biết cache đặt ở những tầng nào và hai chiến lược lazy loading, write-through",
      "Phân biệt read replica (scale đọc) với Multi-AZ (sẵn sàng cao)",
      "Hiểu RDS Proxy giải quyết vấn đề gì",
      "Chọn đúng edge accelerator: Amazon CloudFront hay AWS Global Accelerator",
      "Nhận ra các dịch vụ managed chuyên dụng: AWS Transfer Family và nhóm dịch vụ AI"
    ],
    html: `
<h3>Scale không chỉ là thêm máy</h3>
<p>Cách rẻ và nhanh nhất để chịu tải nhiều hơn thường là <b>đừng để request chạm tới backend</b>: trả lời từ cache gần người dùng, cho các truy vấn đọc sang bản sao, dùng chung kết nối database. Bài này đi qua các "bộ giảm tải" đó, rồi kết thúc bằng nhóm dịch vụ managed chuyên dụng mà đề thi muốn bạn chọn thay cho việc tự xây.</p>
<div class="flow"><span>CloudFront (cache ở edge)</span><span>API Gateway cache</span><span>ElastiCache / DAX (cache dữ liệu)</span><span>Read replica</span><span>Database chính</span></div>

<h3>Cache ở các tầng</h3>
<table><tr><th>Tầng</th><th>Dịch vụ</th><th>Cache cái gì</th></tr>
<tr><td>Edge (gần người dùng)</td><td><b>Amazon CloudFront</b></td><td>Nội dung tĩnh (ảnh, CSS, JS, video) và cả phản hồi động theo TTL</td></tr>
<tr><td>API</td><td>API Gateway caching</td><td>Phản hồi của method theo stage</td></tr>
<tr><td>Dữ liệu ứng dụng</td><td><b>Amazon ElastiCache</b> (Valkey, Redis OSS, Memcached)</td><td>Kết quả truy vấn database, session, bảng xếp hạng, bộ đếm</td></tr>
<tr><td>DynamoDB</td><td><b>DynamoDB Accelerator (DAX)</b></td><td>Kết quả đọc DynamoDB, đưa độ trễ từ mili giây xuống <b>micro giây</b>; tương thích API DynamoDB nên gần như không sửa code</td></tr></table>
<p><b>Valkey/Redis OSS hay Memcached?</b> Valkey/Redis OSS: cấu trúc dữ liệu phong phú (sorted set cho leaderboard, pub/sub), <b>replication, Multi-AZ tự failover, lưu bền, backup</b>. Memcached: cache key-value đơn giản, đa luồng, không replication. Cần sẵn sàng cao hoặc lưu session bền → chọn Valkey/Redis OSS.</p>

<h3>Hai chiến lược caching</h3>
<table><tr><th></th><th>Lazy loading (cache-aside)</th><th>Write-through</th></tr>
<tr><td>Cách làm</td><td>Chỉ nạp vào cache <b>khi cần</b>: đọc cache → miss → đọc database → ghi vào cache</td><td>Mỗi lần <b>ghi database</b> thì ghi/cập nhật cache luôn</td></tr>
<tr><td>Ưu</td><td>Chỉ cache dữ liệu thực sự được đọc; node cache hỏng không gây lỗi, chỉ chậm</td><td>Dữ liệu trong cache luôn mới</td></tr>
<tr><td>Nhược</td><td>Cache miss tốn thêm lượt đi về; dữ liệu có thể <b>cũ (stale)</b></td><td>Ghi chậm hơn; cache chứa cả dữ liệu không ai đọc; node mới thiếu dữ liệu</td></tr></table>
<p>Thực tế thường <b>kết hợp cả hai và đặt TTL</b> (time to live: số giây trước khi key hết hạn) để dữ liệu cũ tự bị loại. Đề hỏi "phải luôn đọc được dữ liệu mới nhất từ cache" → write-through; "giảm tải đọc với ít thay đổi và chấp nhận hơi cũ" → lazy loading + TTL.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Cache giống tờ giấy nhớ dán ở quầy: câu nào khách hỏi suốt thì ghi sẵn câu trả lời, khỏi chạy vào kho tra sổ. <b>Lazy loading</b>: có người hỏi rồi mới tra sổ và ghi lại. <b>Write-through</b>: mỗi lần sổ thay đổi là sửa luôn giấy nhớ. <b>TTL</b>: giấy nhớ cũ quá một giờ thì xé bỏ.</p>
</div>

<h3>Read replica: scale đọc cho database quan hệ</h3>
<p><b>Read replica</b> là bản sao chỉ-đọc của database, được cập nhật bằng sao chép <b>bất đồng bộ</b> (asynchronous) từ instance chính, nên có thể trễ vài giây (<i>replica lag</i>). Ứng dụng gửi lệnh đọc nặng (báo cáo, tìm kiếm, dashboard) sang endpoint của replica.</p>
<table><tr><th></th><th>Read replica</th><th>Multi-AZ (standby)</th></tr>
<tr><td>Mục đích</td><td><b>Hiệu năng</b>: scale đọc</td><td><b>Sẵn sàng cao</b>: failover tự động</td></tr>
<tr><td>Sao chép</td><td>Bất đồng bộ</td><td>Đồng bộ (synchronous)</td></tr>
<tr><td>Phục vụ đọc?</td><td>Có</td><td>Không (standby của Multi-AZ DB instance không nhận traffic)</td></tr>
<tr><td>Khác Region?</td><td>Được (cross-Region read replica: đọc gần người dùng và phục vụ DR)</td><td>Không, chỉ trong một Region</td></tr>
<tr><td>Failover</td><td>Phải <b>promote thủ công</b> thành database độc lập</td><td>Tự động, endpoint giữ nguyên</td></tr></table>
<ul>
<li><b>Aurora</b>: tối đa <b>15 Aurora Replica</b> dùng chung lớp lưu trữ với writer (lag rất thấp), có <b>reader endpoint</b> tự chia tải, và replica cũng là đích failover. Aurora Auto Scaling tự thêm bớt replica.</li>
<li><b>RDS Multi-AZ DB cluster</b>: 1 writer + 2 reader ở 3 AZ, vừa sẵn sàng cao vừa đọc được (bài 2-8).</li>
<li>Read replica <b>không</b> giúp gì cho tải <b>ghi</b>. Ghi quá tải → instance lớn hơn, hàng đợi SQS làm bộ đệm, hoặc DynamoDB.</li>
</ul>

<h3>Amazon RDS Proxy</h3>
<p>Mỗi kết nối database tốn bộ nhớ và CPU. Ứng dụng mở/đóng kết nối liên tục (đặc biệt là <b>Lambda</b> scale lên hàng nghìn bản) có thể làm database báo "too many connections". <b>Amazon RDS Proxy</b> là proxy được quản lý đứng giữa ứng dụng và RDS/Aurora:</p>
<ul>
<li><b>Connection pooling</b>: gom và dùng chung kết nối, giúp ứng dụng scale tốt hơn.</li>
<li><b>Failover mượt hơn</b>: khi database failover, proxy tự nối sang instance standby và <b>giữ kết nối của ứng dụng</b>, ứng dụng ít bị lỗi hơn.</li>
<li><b>Bảo mật</b>: có thể bắt buộc IAM authentication, lấy mật khẩu từ Secrets Manager, ứng dụng không cần giữ mật khẩu database.</li>
<li>Không cần sửa code: chỉ đổi endpoint kết nối sang endpoint của proxy.</li>
</ul>

<h3>Edge accelerator: CloudFront và Global Accelerator</h3>
<table><tr><th></th><th>Amazon CloudFront</th><th>AWS Global Accelerator</th></tr>
<tr><td>Bản chất</td><td><b>CDN</b>: cache nội dung ở edge location</td><td>Đưa traffic vào <b>mạng toàn cầu của AWS</b> từ edge gần nhất, không cache</td></tr>
<tr><td>Giao thức</td><td>HTTP/HTTPS (và WebSocket)</td><td><b>TCP và UDP</b> bất kỳ</td></tr>
<tr><td>Địa chỉ</td><td>Tên miền (IP thay đổi)</td><td><b>2 địa chỉ IPv4 tĩnh</b> (anycast) làm cửa vào cố định</td></tr>
<tr><td>Đích</td><td>Origin: S3, ALB, API Gateway, máy chủ HTTP bất kỳ</td><td>Endpoint: NLB, ALB, EC2, Elastic IP ở một hoặc nhiều Region</td></tr>
<tr><td>Failover</td><td><b>Origin group</b>: origin chính lỗi thì chuyển sang origin phụ, theo từng request</td><td>Health check, tự chuyển sang endpoint/Region khoẻ trong thời gian rất ngắn, <b>không phụ thuộc cache DNS</b></td></tr>
<tr><td>Chọn khi</td><td>Website, API, video, nội dung tĩnh/động qua HTTP; cần cache, WAF, HTTPS ở edge</td><td>Game, VoIP, IoT (UDP/TCP), cần IP tĩnh, failover nhanh giữa các Region</td></tr></table>
<p>Với S3: <b>S3 Transfer Acceleration</b> tăng tốc <i>upload</i> đường dài vào một bucket qua edge location.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Trang chủ BánhNgon có 300 ảnh bánh. Minh đặt ảnh trên S3 sau CloudFront: khách ở Cà Mau hay Hà Giang đều tải ảnh từ edge gần nhất, server gốc gần như không phải phục vụ ảnh. Danh mục bánh được cache trong ElastiCache theo lazy loading với TTL 10 phút; riêng <i>số bánh còn lại</i> thì dùng write-through vì khách phải thấy con số đúng.</p>
<p>Báo cáo doanh thu cuối ngày từng làm database chính chậm cả tiếng. Minh trỏ công cụ báo cáo sang reader endpoint của Aurora. Còn các hàm Lambda xử lý đơn thì đi qua RDS Proxy, hết hẳn lỗi cạn kết nối trong giờ cao điểm.</p>
</div>

<h3>AWS Transfer Family và các dịch vụ managed "thay cho tự xây"</h3>
<p>Task 2.1 yêu cầu biết <i>managed services with appropriate use cases</i>. Quy tắc của đề: nếu có dịch vụ managed làm đúng việc đó, nó thắng phương án tự dựng trên EC2 ("least operational overhead").</p>
<ul>
<li><b>AWS Transfer Family</b>: máy chủ truyền file được quản lý hoàn toàn qua <b>SFTP, FTPS, FTP, AS2</b> (và giao diện web), lưu thẳng vào <b>Amazon S3</b> hoặc <b>Amazon EFS</b>. Đối tác giữ nguyên client và quy trình SFTP hiện có; bạn bỏ được máy chủ SFTP tự quản. Sẵn sàng cao nhiều AZ, xác thực bằng khoá SSH, thư mục công ty hoặc nhà cung cấp danh tính tuỳ biến.</li>
<li><b>Amazon SQS / SNS / EventBridge / Step Functions</b>: thay cho hàng đợi, cron, bộ điều phối tự viết.</li>
<li><b>AWS Secrets Manager</b>: lưu và <b>tự xoay vòng</b> mật khẩu database, API key thay vì để trong file cấu hình (chi tiết ở Domain 1).</li>
<li><b>Amazon Cognito</b>: đăng ký/đăng nhập người dùng cho app thay vì tự viết hệ thống tài khoản.</li>
</ul>

<h3>Dịch vụ AI chuyên dụng: dùng API thay vì tự huấn luyện mô hình</h3>
<table><tr><th>Yêu cầu</th><th>Dịch vụ</th></tr>
<tr><td>Phân tích văn bản: cảm xúc, thực thể, cụm từ khoá, ngôn ngữ, phát hiện PII</td><td><b>Amazon Comprehend</b></td></tr>
<tr><td>Chuyển văn bản thành giọng nói</td><td><b>Amazon Polly</b></td></tr>
<tr><td>Chuyển giọng nói/âm thanh thành văn bản</td><td><b>Amazon Transcribe</b></td></tr>
<tr><td>Dịch ngôn ngữ</td><td><b>Amazon Translate</b></td></tr>
<tr><td>Trích chữ, biểu mẫu, bảng từ tài liệu scan/PDF</td><td><b>Amazon Textract</b></td></tr>
<tr><td>Phân tích ảnh và video: vật thể, khuôn mặt, nội dung không phù hợp</td><td><b>Amazon Rekognition</b></td></tr>
<tr><td>Chatbot giao tiếp bằng giọng nói và văn bản</td><td><b>Amazon Lex</b></td></tr>
<tr><td>Tự xây, huấn luyện và triển khai mô hình ML riêng</td><td><b>Amazon SageMaker AI</b> (tên cũ: Amazon SageMaker)</td></tr></table>
<p>Các dịch vụ này ghép với nhau thành pipeline serverless, ví dụ: file ghi âm lên S3 → Lambda → <b>Transcribe</b> → <b>Translate</b> → <b>Comprehend</b> (cảm xúc) → lưu DynamoDB.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>"Database quá tải vì truy vấn báo cáo" → read replica; bật Multi-AZ <b>không</b> giảm tải đọc.</li>
<li>Read replica có lag: tính năng cần đọc-ngay-sau-khi-ghi phải đọc từ instance chính.</li>
<li>"Static IP addresses" hoặc "UDP" → Global Accelerator, không phải CloudFront.</li>
<li>Textract (đọc tài liệu) ≠ Rekognition (hiểu ảnh/video) ≠ Comprehend (hiểu ý nghĩa văn bản).</li>
<li>Polly: text → speech. Transcribe: speech → text. Đừng đảo.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Reduce latency for global users of static content" → <b>CloudFront</b>.</li>
<li>"Read-heavy workload, offload reporting queries" → <b>read replica</b> (Aurora Replica + reader endpoint).</li>
<li>"Frequently read data, sub-millisecond response" → <b>ElastiCache</b>; với DynamoDB → <b>DAX</b>.</li>
<li>"Session store that survives node failure" → <b>ElastiCache for Valkey/Redis OSS Multi-AZ</b>.</li>
<li>"Too many database connections from Lambda", "improve failover resilience without code changes" → <b>RDS Proxy</b>.</li>
<li>"Non-HTTP (UDP/TCP) global application, fixed entry IPs, fast regional failover" → <b>Global Accelerator</b>.</li>
<li>"Partners upload files via SFTP into S3, no servers to manage" → <b>AWS Transfer Family</b>.</li>
<li>"Extract text and tables from scanned forms" → <b>Textract</b>; "sentiment of reviews" → <b>Comprehend</b>.</li>
</ul></div>
`,
    summary: [
      "Cache theo tầng: CloudFront ở edge, API Gateway cache, ElastiCache cho dữ liệu ứng dụng, DAX cho DynamoDB (micro giây).",
      "Lazy loading chỉ nạp khi cần (có thể cũ, có cache miss); write-through cập nhật cache khi ghi (luôn mới, ghi chậm hơn); kết hợp với TTL.",
      "Read replica sao chép bất đồng bộ để scale đọc, có thể ở Region khác, promote thủ công; Multi-AZ là để sẵn sàng cao, không để scale đọc.",
      "Aurora có tối đa 15 Aurora Replica, reader endpoint chia tải và replica là đích failover.",
      "RDS Proxy gom kết nối (đặc biệt cho Lambda) và giữ kết nối ứng dụng khi database failover.",
      "CloudFront = CDN cho HTTP có cache và origin failover; Global Accelerator = 2 IP tĩnh anycast cho TCP/UDP, failover nhanh giữa các Region.",
      "Ưu tiên dịch vụ managed: Transfer Family cho SFTP/FTPS/FTP/AS2 vào S3/EFS; Comprehend, Polly, Transcribe, Translate, Textract, Rekognition, Lex cho AI."
    ],
    terms: [
      ["caching", "lưu tạm kết quả để trả lời nhanh, giảm tải backend"],
      ["lazy loading (cache-aside)", "chỉ nạp cache khi có yêu cầu đọc bị miss"],
      ["write-through", "cập nhật cache mỗi khi ghi database"],
      ["TTL (time to live)", "thời gian sống của một mục trong cache"],
      ["cache hit / cache miss", "tìm thấy / không tìm thấy dữ liệu trong cache"],
      ["read replica", "bản sao chỉ-đọc, cập nhật bất đồng bộ"],
      ["replica lag", "độ trễ của bản sao so với bản chính"],
      ["connection pooling", "gom và dùng chung kết nối database"],
      ["CDN (content delivery network)", "mạng phân phối nội dung qua edge location"],
      ["origin", "nguồn nội dung gốc của CloudFront"],
      ["anycast static IP", "IP tĩnh được quảng bá từ nhiều edge location"],
      ["purpose-built service", "dịch vụ chuyên dụng cho một loại việc"]
    ]
  },
  // ───────────────────────── 2-8 ─────────────────────────
  {
    id: "2-8",
    module: 2,
    title: "High availability và fault tolerance: loại bỏ single point of failure trên nhiều AZ và Region",
    mins: 28,
    goals: [
      "Phân biệt high availability, fault tolerance và disaster recovery",
      "Tìm và loại bỏ single point of failure ở từng tầng: mạng, tính toán, dữ liệu",
      "Chọn đúng Route 53 routing policy và health check cho từng kiểu failover",
      "So sánh các lựa chọn sẵn sàng cao của RDS, Aurora, DynamoDB, S3, EFS, EBS",
      "Tăng độ tin cậy cho ứng dụng cũ không sửa được code"
    ],
    html: `
<h3>Ba khái niệm dễ lẫn</h3>
<table><tr><th>Khái niệm</th><th>Ý nghĩa</th><th>Ví dụ</th></tr>
<tr><td><b>High availability (HA)</b></td><td>Hệ thống <b>tự phục hồi nhanh</b> khi một thành phần hỏng; chấp nhận gián đoạn ngắn</td><td>RDS Multi-AZ failover trong 1–2 phút; ASG thay máy hỏng</td></tr>
<tr><td><b>Fault tolerance (FT)</b></td><td>Hệ thống <b>tiếp tục chạy không gián đoạn, không giảm công suất</b> khi một thành phần hỏng; đắt hơn vì dư thừa nhiều hơn</td><td>Chạy đủ công suất ở các AZ còn lại ngay cả khi mất hẳn một AZ; DynamoDB, S3</td></tr>
<tr><td><b>Disaster recovery (DR)</b></td><td>Khôi phục sau thảm hoạ lớn (mất cả Region, dữ liệu bị xoá/mã hoá)</td><td>Backup sang Region khác, warm standby (bài 2-9)</td></tr></table>
<p><b>Bài toán công suất kinh điển:</b> ứng dụng cần 6 instance để phục vụ đủ tải và phải <i>chịu được mất một AZ mà không giảm công suất</i>. Với 2 AZ phải chạy 6 + 6 = 12 máy; với 3 AZ chỉ cần 3 + 3 + 3 = 9 máy (mất một AZ vẫn còn 6). Nhiều AZ hơn → rẻ hơn cho cùng mức chịu lỗi.</p>

<h3>Hạ tầng toàn cầu nhìn từ góc độ chịu lỗi</h3>
<ul>
<li><b>Availability Zone</b>: một hoặc nhiều data center tách biệt về điện, mạng. Phạm vi của một subnet, một EBS volume (mặc định), một EC2 instance, một NAT gateway kiểu zonal.</li>
<li><b>Region</b>: gồm nhiều AZ độc lập. Dịch vụ <i>Regional</i> như S3, DynamoDB, SQS, SNS, Lambda, API Gateway, ELB, EFS tự trải trên nhiều AZ: bạn không phải làm gì thêm để chịu được mất một AZ.</li>
<li><b>Dịch vụ toàn cầu/edge</b>: Route 53, CloudFront, Global Accelerator, IAM: điều hướng người dùng giữa các Region.</li>
</ul>
<p>Quy tắc: <b>Multi-AZ để sẵn sàng cao</b> (chống lỗi máy, lỗi data center); <b>Multi-Region để DR, độ trễ thấp toàn cầu hoặc yêu cầu pháp lý</b>. AWS không tự sao chép tài nguyên sang Region khác: bạn phải chủ động bật.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>Single point of failure (SPOF)</b> là cái cầu duy nhất vào làng: cầu sập thì cả làng bị cô lập, dù trong làng mọi thứ vẫn tốt. Thiết kế resilient là đi dọc đường của một request, từ DNS tới database, và hỏi ở mỗi chặng: "cái này chết thì sao?". Chỗ nào câu trả lời là "sập hết" thì phải xây thêm cầu thứ hai ở một AZ khác.</p>
</div>

<h3>Loại bỏ SPOF theo từng tầng</h3>
<table><tr><th>Tầng</th><th>SPOF thường gặp</th><th>Cách sửa</th></tr>
<tr><td>DNS / cửa vào</td><td>Trỏ thẳng DNS vào IP của một EC2</td><td>Route 53 alias → load balancer; health check + failover</td></tr>
<tr><td>Web/app</td><td>Một EC2, hoặc nhiều EC2 trong một AZ</td><td>ALB + Auto Scaling group trải ≥ 2 AZ, ứng dụng stateless</td></tr>
<tr><td>Mạng ra ngoài</td><td>Một NAT gateway cho mọi AZ; NAT instance tự quản</td><td>Mỗi AZ một NAT gateway và route table của private subnet trỏ về NAT gateway <i>cùng AZ</i>; hoặc dùng regional NAT gateway tự mở rộng theo các AZ</td></tr>
<tr><td>Kết nối on-premises</td><td>Một đường Direct Connect / một VPN tunnel</td><td>Hai kết nối Direct Connect ở hai địa điểm, hoặc Direct Connect + Site-to-Site VPN dự phòng</td></tr>
<tr><td>Database</td><td>RDS Single-AZ; database tự cài trên một EC2</td><td>RDS Multi-AZ, Aurora, DynamoDB</td></tr>
<tr><td>File/state</td><td>File trên EBS của một máy; session trong RAM</td><td>S3, EFS; ElastiCache Multi-AZ</td></tr>
<tr><td>Cache</td><td>Một node cache</td><td>Replication group Multi-AZ với automatic failover</td></tr></table>

<h3>Mạng cơ bản quyết định độ sẵn sàng</h3>
<ul>
<li><b>Subnet</b> thuộc đúng một AZ. Muốn Multi-AZ phải có subnet (public và private) ở từng AZ.</li>
<li><b>Route table</b> quyết định traffic của subnet đi đâu: <code>0.0.0.0/0 → internet gateway</code> làm subnet thành public; <code>0.0.0.0/0 → NAT gateway</code> cho private subnet ra internet. Internet gateway có sẵn tính dư thừa và co giãn ngang.</li>
<li><b>NAT gateway</b> (kiểu zonal) được tạo trong một AZ cụ thể và có dư thừa <i>trong</i> AZ đó. Nếu các AZ dùng chung một NAT gateway, AZ đó sập thì các AZ khác mất đường ra internet → tạo NAT gateway ở mỗi AZ.</li>
<li><b>Elastic IP</b> và <b>elastic network interface (ENI)</b> có thể gắn lại sang instance dự phòng trong cùng AZ: kỹ thuật failover thủ công cho ứng dụng cũ gắn với IP/MAC cố định.</li>
</ul>

<h3>Amazon Route 53: định tuyến và failover bằng DNS</h3>
<table><tr><th>Routing policy</th><th>Dùng khi</th></tr>
<tr><td><b>Simple</b></td><td>Một tài nguyên, không cần logic</td></tr>
<tr><td><b>Failover</b></td><td><b>Active-passive</b>: primary khoẻ thì trả primary, hỏng thì trả secondary (Region DR, hoặc trang tĩnh "bảo trì" trên S3)</td></tr>
<tr><td><b>Weighted</b></td><td>Chia traffic theo tỉ lệ: blue/green, canary, thử nghiệm A/B</td></tr>
<tr><td><b>Latency</b></td><td>Có tài nguyên ở nhiều Region, đưa người dùng tới Region có <b>độ trễ thấp nhất</b> (active-active)</td></tr>
<tr><td><b>Geolocation</b></td><td>Theo <b>vị trí người dùng</b> (quốc gia/châu lục): nội dung theo vùng, tuân thủ pháp lý</td></tr>
<tr><td><b>Geoproximity</b></td><td>Theo vị trí <b>tài nguyên</b>, có "bias" để dịch chuyển traffic giữa các vùng</td></tr>
<tr><td><b>Multivalue answer</b></td><td>Trả về tối đa 8 bản ghi <b>khoẻ mạnh</b> chọn ngẫu nhiên (không thay thế load balancer)</td></tr>
<tr><td><b>IP-based</b></td><td>Định tuyến theo dải IP nguồn của người dùng</td></tr></table>
<ul>
<li><b>Health check</b>: theo dõi một endpoint, theo dõi các health check khác (<i>calculated</i>), hoặc theo dõi một <b>CloudWatch alarm</b> (dùng cho tài nguyên private không thể kiểm tra từ internet). Bản ghi gắn health check hỏng sẽ bị loại khỏi câu trả lời.</li>
<li><b>Alias record</b>: trỏ tới tài nguyên AWS (ALB, CloudFront, S3 website, API Gateway…), tạo được ở <b>zone apex</b> (ví dụ <code>banhngon.vn</code>) nơi CNAME không được phép, và không bị tính phí truy vấn. Bật <i>Evaluate target health</i> để alias tự theo sức khoẻ của load balancer.</li>
<li><b>TTL</b>: failover bằng DNS phụ thuộc thời gian client giữ cache. TTL thấp → chuyển nhanh hơn. Cần chuyển gần như tức thì và không phụ thuộc DNS → Global Accelerator.</li>
</ul>

<h3>Sẵn sàng cao cho tầng dữ liệu</h3>
<table><tr><th>Lựa chọn</th><th>Cơ chế</th><th>Ghi nhớ</th></tr>
<tr><td><b>RDS Multi-AZ DB instance</b></td><td>1 standby ở AZ khác, sao chép <b>đồng bộ</b></td><td>Failover tự động, thường 60–120 giây, <b>endpoint không đổi</b>; standby không phục vụ đọc</td></tr>
<tr><td><b>RDS Multi-AZ DB cluster</b></td><td>1 writer + <b>2 reader đọc được</b> ở 3 AZ, sao chép bán đồng bộ</td><td>Failover nhanh hơn, có thêm công suất đọc</td></tr>
<tr><td><b>Amazon Aurora</b></td><td>Dữ liệu được lưu nhiều bản trên nhiều AZ; tối đa 15 replica là đích failover</td><td>Có replica: dịch vụ thường khôi phục dưới 60 giây; dùng cluster endpoint (ghi) và reader endpoint (đọc)</td></tr>
<tr><td><b>Aurora Global Database</b></td><td>1 Region chính + tối đa 10 Region phụ chỉ-đọc, sao chép thường dưới 1 giây</td><td>DR liên Region với RPO/RTO thấp; đọc gần người dùng</td></tr>
<tr><td><b>DynamoDB</b></td><td>Tự lưu trên nhiều AZ trong Region</td><td><b>Global tables</b>: multi-Region, <b>multi-active</b> (ghi được ở mọi Region)</td></tr>
<tr><td><b>ElastiCache (Valkey/Redis OSS)</b></td><td>Primary + replica khác AZ, automatic failover</td><td>Global Datastore cho liên Region</td></tr></table>

<h3>Độ bền (durability) và sao chép của lưu trữ</h3>
<ul>
<li><b>Amazon S3</b>: thiết kế cho độ bền <b>99,999999999% (11 số 9)</b>, lưu dư thừa trên <b>tối thiểu 3 AZ</b> (trừ S3 One Zone-IA chỉ ở 1 AZ). <b>Versioning</b> chống ghi đè/xoá nhầm. <b>Replication</b>: Cross-Region Replication (CRR) sang Region khác cho DR/tuân thủ, Same-Region Replication (SRR) trong cùng Region; chỉ áp dụng cho object mới, object có sẵn cần <b>S3 Batch Replication</b>; <b>S3 Replication Time Control</b> cho cam kết sao chép trong 15 phút.</li>
<li><b>Amazon EFS</b>: file system kiểu Regional có mount target ở từng AZ, nhiều máy ở nhiều AZ cùng dùng; kiểu One Zone rẻ hơn nhưng chỉ ở một AZ. Có replication sang Region khác.</li>
<li><b>Amazon EBS</b>: mặc định một volume nằm trong <b>một AZ</b>; AZ đó sập là không truy cập được. Bảo vệ bằng <b>snapshot</b> (incremental, lưu trên S3, sao chép được sang Region khác) và Amazon Data Lifecycle Manager/AWS Backup để tự động hoá.</li>
<li><b>Instance store</b>: không bền, không dùng cho dữ liệu cần giữ.</li>
</ul>
<p><b>Durability</b> (không mất dữ liệu) khác <b>availability</b> (truy cập được lúc cần): S3 One Zone-IA vẫn rất bền trước lỗi ổ đĩa nhưng mất AZ là mất dữ liệu.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Minh rà kiến trúc BánhNgon theo đường đi của một đơn hàng và tìm ra bốn "cây cầu độc mộc": (1) cả hai private subnet dùng chung một NAT gateway ở AZ a, (2) RDS MySQL chạy Single-AZ, (3) ảnh bánh do nhân viên tải lên nằm trên EBS của một máy web, (4) bản ghi DNS trỏ thẳng vào Elastic IP của máy đó.</p>
<p>Cậu sửa lần lượt: thêm NAT gateway ở AZ b và tách route table; bật Multi-AZ cho RDS (không đổi endpoint nên không sửa ứng dụng); chuyển ảnh sang S3; đặt ALB trước Auto Scaling group ở 2 AZ và đổi DNS thành alias trỏ tới ALB. Cuối cùng thêm bản ghi failover: nếu ALB không khoẻ, Route 53 trả về trang tĩnh "BánhNgon đang bảo trì" trên S3 + CloudFront.</p>
</div>

<h3>Ứng dụng cũ không sửa được code</h3>
<p>Task 2.2 có kỹ năng: tăng độ tin cậy cho <i>legacy applications and applications not built for the cloud</i>. Các "miếng dán" không cần sửa ứng dụng:</p>
<ul>
<li><b>RDS Multi-AZ</b> và <b>RDS Proxy</b>: endpoint không đổi, failover trong suốt hơn.</li>
<li><b>ASG với min = max = desired = 1</b> trải trên nhiều AZ: ứng dụng chỉ chạy được một bản vẫn <b>tự hồi phục</b> (máy chết → ASG dựng máy mới, có thể ở AZ khác). Kết hợp EFS để dữ liệu đi theo.</li>
<li><b>EC2 automatic recovery</b>: khi system status check lỗi (hỏng phần cứng bên dưới), AWS khôi phục instance sang máy chủ khác và giữ nguyên instance ID, IP private, Elastic IP, EBS volume; dữ liệu trong RAM bị mất.</li>
<li><b>ALB sticky sessions</b> cho ứng dụng giữ session trên máy; <b>EFS/FSx</b> cho ứng dụng cần file share; <b>Amazon MQ</b> cho ứng dụng dùng JMS; <b>AWS Transfer Family</b> cho quy trình SFTP.</li>
<li><b>Placement group kiểu spread</b>: đặt một nhóm nhỏ instance quan trọng trên các phần cứng riêng biệt (tối đa 7 instance đang chạy mỗi AZ mỗi nhóm) để giảm lỗi đồng thời. Kiểu <i>cluster</i> thì gom vào một AZ để có độ trễ thấp (hiệu năng, không phải HA); <i>partition</i> cho hệ phân tán lớn như HDFS, Kafka.</li>
</ul>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>Multi-AZ ≠ read replica ≠ backup. Multi-AZ không cứu khi ai đó <code>DROP TABLE</code> (lệnh được sao chép ngay sang standby): cần backup/point-in-time recovery.</li>
<li>"Highly available" trong một Region → Multi-AZ, <b>không</b> cần Multi-Region (đắt và phức tạp hơn yêu cầu).</li>
<li>Geolocation (vị trí người dùng, để tuân thủ/nội dung) ≠ latency (Region nhanh nhất) ≠ geoproximity (dịch chuyển bằng bias).</li>
<li>Multivalue answer không phải load balancer; simple routing không có health check.</li>
<li>Alias dùng cho zone apex; CNAME thì không.</li>
<li>Elastic IP gắn lại bằng tay không phải thiết kế HA tốt khi có thể dùng load balancer.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"Database must fail over automatically with no application changes" → <b>RDS Multi-AZ</b>.</li>
<li>"Withstand the loss of an AZ without capacity reduction" → tính dư công suất trên 3 AZ.</li>
<li>"Active-passive failover to a static site / DR Region" → <b>Route 53 failover routing + health check</b>.</li>
<li>"Users must be served only from their country's Region" → <b>geolocation routing</b>.</li>
<li>"Lowest latency for global users across Regions" → <b>latency-based routing</b> (hoặc Global Accelerator).</li>
<li>"Multi-Region, multi-active NoSQL" → <b>DynamoDB global tables</b>; relational, liên Region → <b>Aurora Global Database</b>.</li>
<li>"Single EC2 legacy app must recover automatically" → <b>ASG min=max=1 nhiều AZ</b> hoặc <b>EC2 automatic recovery</b>.</li>
<li>"Private instances in one AZ lose internet when another AZ fails" → <b>NAT gateway ở mỗi AZ</b>.</li>
</ul></div>
`,
    summary: [
      "HA = tự phục hồi nhanh, chấp nhận gián đoạn ngắn; fault tolerance = không gián đoạn, không giảm công suất; DR = khôi phục sau thảm hoạ.",
      "Multi-AZ cho sẵn sàng cao trong Region; Multi-Region cho DR, độ trễ toàn cầu, pháp lý. Dùng 3 AZ thì dư ít công suất hơn 2 AZ cho cùng mức chịu lỗi.",
      "Rà từng tầng tìm SPOF: DNS, load balancer + ASG nhiều AZ, NAT gateway mỗi AZ, database Multi-AZ, file trên S3/EFS.",
      "Route 53: failover (active-passive), weighted (chia tỉ lệ), latency (Region nhanh nhất), geolocation (vị trí người dùng), multivalue (tối đa 8 bản ghi khoẻ); alias dùng được ở zone apex.",
      "RDS Multi-AZ: standby đồng bộ, failover 60–120 giây, endpoint không đổi, không phục vụ đọc; Multi-AZ DB cluster có 2 reader đọc được.",
      "Aurora Global Database và DynamoDB global tables (multi-active) cho liên Region; S3 bền 11 số 9 trên tối thiểu 3 AZ, có CRR/SRR; EBS mặc định trong một AZ, bảo vệ bằng snapshot.",
      "Ứng dụng cũ: RDS Multi-AZ/RDS Proxy, ASG min=max=1, EC2 automatic recovery, sticky sessions, EFS/FSx."
    ],
    terms: [
      ["high availability (HA)", "tính sẵn sàng cao: tự phục hồi nhanh khi có lỗi"],
      ["fault tolerance", "chịu lỗi: tiếp tục chạy không gián đoạn khi thành phần hỏng"],
      ["single point of failure (SPOF)", "điểm hỏng duy nhất làm sập cả hệ thống"],
      ["failover", "chuyển sang tài nguyên dự phòng khi tài nguyên chính hỏng"],
      ["active-passive / active-active", "một bên chạy, một bên chờ / mọi bên cùng phục vụ"],
      ["routing policy", "chính sách Route 53 trả lời truy vấn DNS"],
      ["alias record", "bản ghi Route 53 trỏ tới tài nguyên AWS, dùng được ở zone apex"],
      ["synchronous / asynchronous replication", "sao chép đồng bộ / bất đồng bộ"],
      ["durability", "độ bền: dữ liệu không bị mất"],
      ["availability", "độ sẵn sàng: truy cập được khi cần"],
      ["route table", "bảng định tuyến của subnet"],
      ["legacy application", "ứng dụng cũ, không thiết kế cho cloud"]
    ]
  },
  // ───────────────────────── 2-9 ─────────────────────────
  {
    id: "2-9",
    module: 2,
    title: "Disaster recovery, backup, tự động hoá hạ tầng và khả năng quan sát",
    mins: 28,
    goals: [
      "Hiểu RPO, RTO và chọn 1 trong 4 chiến lược DR theo yêu cầu và ngân sách",
      "Dùng AWS Backup, snapshot, replication và AWS Elastic Disaster Recovery để bảo vệ dữ liệu",
      "Giữ hạ tầng toàn vẹn bằng infrastructure as code và immutable infrastructure",
      "Tính tới service quotas, throttling và các distributed design pattern (retry, backoff, circuit breaker)",
      "Chọn chỉ số và công cụ quan sát: CloudWatch, AWS X-Ray, AWS Health Dashboard"
    ],
    html: `
<h3>RPO và RTO: hai con số quyết định mọi thứ</h3>
<ul>
<li><b>RPO (Recovery Point Objective)</b>: lượng <b>dữ liệu</b> tối đa chấp nhận mất, đo bằng thời gian. RPO 1 giờ = được phép mất tối đa 1 giờ dữ liệu gần nhất → quyết định <i>tần suất backup/kiểu replication</i>.</li>
<li><b>RTO (Recovery Time Objective)</b>: <b>thời gian</b> tối đa chấp nhận hệ thống ngừng → quyết định <i>bao nhiêu hạ tầng phải dựng sẵn</i> ở nơi dự phòng.</li>
</ul>
<div class="flow"><span>Backup gần nhất</span><span>← RPO (dữ liệu mất) →</span><span>THẢM HOẠ</span><span>← RTO (thời gian ngừng) →</span><span>Hệ thống chạy lại</span></div>
<p>RPO/RTO càng nhỏ thì chi phí càng cao. Đề thi luôn cho con số ("RPO 15 minutes, RTO 1 hour") kèm "MOST cost-effective": chọn chiến lược <b>rẻ nhất mà vẫn đạt</b> cả hai con số.</p>

<h3>Bốn chiến lược DR</h3>
<table><tr><th>Chiến lược</th><th>Ở Region DR có gì</th><th>RPO / RTO</th><th>Chi phí</th></tr>
<tr><td><b>Backup and restore</b></td><td>Chỉ có <b>bản backup</b> (snapshot, AMI, dữ liệu S3 sao chép sang). Khi có sự cố mới dựng hạ tầng (bằng IaC) và restore</td><td>Hàng giờ</td><td>$ (thấp nhất)</td></tr>
<tr><td><b>Pilot light</b></td><td><b>Dữ liệu luôn được sao chép và "sống"</b> (database replica), hạ tầng lõi có sẵn; máy chủ ứng dụng <b>tắt/chưa tạo</b></td><td>Hàng chục phút</td><td>$$</td></tr>
<tr><td><b>Warm standby</b></td><td>Một bản <b>thu nhỏ nhưng chạy đầy đủ</b> của production, nhận được traffic ngay rồi scale up</td><td>Vài phút</td><td>$$$</td></tr>
<tr><td><b>Multi-site active/active</b></td><td>Đủ công suất ở nhiều Region, <b>cùng phục vụ</b> traffic</td><td>Gần như bằng 0</td><td>$$$$</td></tr></table>
<p>Điểm phân biệt hay bị hỏi: <b>pilot light không thể xử lý request</b> nếu chưa "bật" máy chủ và scale; <b>warm standby xử lý được ngay</b> (ở công suất giảm) và chỉ cần scale up. <i>Hot standby</i> là biến thể active/passive đủ công suất nhưng không nhận traffic cho đến khi failover.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Nhà bạn hay mất điện. <b>Backup and restore</b>: cất tiền, mất điện thì đi mua máy phát. <b>Pilot light</b>: có sẵn máy phát và bình xăng trong kho, mất điện thì kéo ra nổ máy. <b>Warm standby</b>: máy phát nhỏ luôn nổ sẵn, mất điện thì đèn và tủ lạnh chạy ngay, muốn chạy điều hoà phải đổi sang máy lớn. <b>Active/active</b>: nhà mắc song song hai nguồn điện, mất một nguồn không ai biết.</p>
</div>

<h3>Công cụ cho từng phần của DR</h3>
<table><tr><th>Việc</th><th>Dịch vụ / tính năng</th></tr>
<tr><td>Backup tập trung</td><td><b>AWS Backup</b>: backup plan (lịch, thời gian giữ) áp theo tag cho EBS, EC2, RDS/Aurora, DynamoDB, EFS, FSx, Storage Gateway, S3…; <b>sao chép sang Region khác và account khác</b>; <b>Vault Lock</b> (WORM: không ai sửa/xoá được backup, kể cả root) chống ransomware</td></tr>
<tr><td>Sao chép dữ liệu liên tục sang Region khác</td><td>S3 Cross-Region Replication, RDS cross-Region read replica, <b>Aurora Global Database</b>, <b>DynamoDB global tables</b>, EFS replication, ECR replication</td></tr>
<tr><td>Dựng lại hạ tầng</td><td><b>AWS CloudFormation</b> (StackSets cho nhiều Region/account), AMI sao chép sẵn sang Region DR</td></tr>
<tr><td>Chuyển hướng người dùng</td><td>Route 53 failover/health check, Global Accelerator, CloudFront origin failover</td></tr>
<tr><td>DR cho máy chủ (on-premises hoặc EC2)</td><td><b>AWS Elastic Disaster Recovery</b>: sao chép liên tục ở mức block vào một vùng staging chi phí thấp; khi cần thì khởi chạy máy khôi phục trong vài phút (RPO tính bằng giây, RTO tính bằng phút)</td></tr>
<tr><td>Khôi phục dữ liệu về một thời điểm</td><td>RDS/Aurora automated backup + point-in-time restore (giữ tối đa 35 ngày), DynamoDB PITR (tối đa 35 ngày, chính xác tới giây), S3 Versioning</td></tr></table>
<p><b>Backup khác replication</b>: replication sao chép cả lỗi (xoá nhầm, dữ liệu hỏng, mã hoá bởi ransomware) gần như tức thì; chỉ backup theo thời điểm/versioning mới quay lại được trạng thái trước khi hỏng. Một chiến lược tốt có <b>cả hai</b>, và phải <b>diễn tập restore</b> định kỳ.</p>

<h3>Service quotas và throttling</h3>
<p>Mỗi account có <b>service quotas</b> (hạn mức) theo từng Region: số vCPU On-Demand, số Elastic IP, concurrency của Lambda, tốc độ gọi API… Hạn mức được quản lý ở dịch vụ <b>Service Quotas</b> (xem, yêu cầu tăng, đặt CloudWatch alarm khi gần chạm).</p>
<ul>
<li><b>Bẫy DR kinh điển</b>: Region dự phòng chưa bao giờ chạy tải lớn nên quota vẫn ở mức mặc định. Lúc failover, Auto Scaling không tạo nổi đủ instance. → <b>Yêu cầu tăng quota ở Region DR bằng với production từ trước</b>, và kiểm tra khi diễn tập.</li>
<li><b>Throttling</b>: khi vượt tốc độ cho phép, dịch vụ từ chối bớt request (HTTP 429, lỗi ThrottlingException) để tự bảo vệ. Client phải <b>retry với exponential backoff và jitter</b> (AWS SDK làm sẵn). Phía mình, dùng throttling của API Gateway, reserved concurrency của Lambda, hàng đợi SQS để bảo vệ backend.</li>
<li>Lưu ý quota của hệ ghép nối: API Gateway nhận 10.000 request/giây nhưng Lambda mặc định 1.000 concurrency.</li>
</ul>

<h3>Distributed design patterns: thiết kế cho thất bại</h3>
<ul>
<li><b>Timeout + retry + exponential backoff + jitter</b>: thử lại thưa dần và lệch ngẫu nhiên để không tạo "bão retry".</li>
<li><b>Idempotency</b>: xử lý lặp một request không gây hậu quả (bắt buộc khi có retry và at-least-once delivery).</li>
<li><b>Circuit breaker</b>: phụ thuộc lỗi liên tục thì ngắt gọi một lúc, trả về phương án dự phòng thay vì chờ timeout.</li>
<li><b>Graceful degradation</b>: phần phụ hỏng (gợi ý sản phẩm) thì phần chính (đặt hàng) vẫn chạy; trả trang tĩnh khi backend lỗi.</li>
<li><b>Queue-based load leveling</b> và <b>bulkhead</b> (ngăn khoang: cô lập tài nguyên cho từng nhóm việc để lỗi không lan).</li>
<li><b>Static stability</b>: hệ thống vẫn chạy được mà không cần thay đổi gì khi có sự cố (đã dư sẵn công suất thay vì trông vào việc scale lúc gặp nạn).</li>
<li><b>Health check + failover</b> ở mọi tầng (ELB, Route 53, ASG).</li>
</ul>

<h3>Tự động hoá để giữ hạ tầng toàn vẹn</h3>
<p><b>Infrastructure as code (IaC)</b>: mô tả hạ tầng trong template có kiểm soát phiên bản, tạo ra môi trường giống hệt nhau, không sai sót thủ công.</p>
<ul>
<li><b>AWS CloudFormation</b>: template (YAML/JSON) → stack. <b>Change set</b>: xem trước thay đổi sẽ ảnh hưởng tài nguyên đang chạy thế nào. <b>Drift detection</b>: phát hiện tài nguyên bị sửa tay lệch khỏi template. <b>StackSets</b>: tạo/cập nhật/xoá stack trên nhiều account và Region bằng một thao tác. <b>DeletionPolicy</b> (Retain/Snapshot) và stack policy bảo vệ tài nguyên dữ liệu.</li>
<li><b>AWS Elastic Beanstalk</b>: tải code lên, dịch vụ tự dựng EC2, ALB, Auto Scaling, giám sát. Các kiểu deploy: all at once, rolling, rolling with additional batch, <b>immutable</b>, traffic splitting; <b>blue/green</b> bằng cách hoán đổi CNAME giữa hai environment.</li>
<li><b>AWS Systems Manager</b> (Automation, Patch Manager), <b>AWS Config</b> (phát hiện và tự khắc phục cấu hình sai), EventBridge + Lambda cho phản ứng tự động.</li>
</ul>
<p><b>Immutable infrastructure</b> (hạ tầng bất biến): <b>không sửa máy đang chạy</b>. Muốn thay đổi thì dựng AMI/container image mới, khởi chạy máy mới, chuyển traffic, rồi bỏ máy cũ. Lợi ích: mọi máy giống hệt nhau (không "configuration drift"), <b>rollback</b> chỉ là chuyển traffic về bản cũ. Hiện thực: launch template phiên bản mới + ASG instance refresh, deploy immutable của Beanstalk, <b>blue/green</b> (hai môi trường song song, chuyển bằng Route 53 weighted hoặc đổi target group của ALB), <b>canary</b> (chuyển một phần nhỏ trước).</p>

<h3>Quan sát workload: chỉ số nào, công cụ nào</h3>
<table><tr><th>Công cụ</th><th>Cho biết</th></tr>
<tr><td><b>Amazon CloudWatch</b></td><td><b>Metrics</b> (EC2 mặc định 5 phút một điểm, bật detailed monitoring để có 1 phút), <b>Alarms</b> (kích hoạt Auto Scaling, SNS, hành động EC2; composite alarm gộp nhiều alarm), <b>Logs</b> (cần CloudWatch agent cho log ứng dụng và chỉ số <b>bộ nhớ, ổ đĩa</b> của EC2), dashboards, Synthetics canary (giả lập người dùng gọi endpoint)</td></tr>
<tr><td><b>AWS X-Ray</b></td><td><b>Tracing</b>: theo một request đi qua API Gateway → Lambda → DynamoDB…, vẽ <b>trace map</b>, chỉ ra dịch vụ nào chậm hoặc lỗi trong hệ microservices</td></tr>
<tr><td><b>AWS Health Dashboard</b></td><td>Sự cố và bảo trì theo kế hoạch của AWS <b>ảnh hưởng tới chính tài nguyên trong account của bạn</b>; nối với EventBridge để tự phản ứng</td></tr>
<tr><td><b>AWS CloudTrail</b></td><td>Ai đã gọi API nào (kiểm toán), không phải hiệu năng</td></tr></table>
<p><b>Chọn chỉ số theo yêu cầu nghiệp vụ</b>: sẵn sàng → tỉ lệ lỗi 5xx và <code>HealthyHostCount</code> của ALB, kết quả health check; trải nghiệm → độ trễ <code>TargetResponseTime</code> (p99); công suất → CPU, số request mỗi target, <code>ApproximateNumberOfMessagesVisible</code> và tuổi message cũ nhất của SQS; database → <code>ReplicaLag</code>, số kết nối, dung lượng trống; Lambda → Errors, Throttles, ConcurrentExecutions. Scale theo chỉ số <i>phản ánh đúng tải</i> (worker scale theo hàng đợi, không theo CPU).</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Ban giám đốc BánhNgon đặt yêu cầu: hệ thống đặt hàng mất tối đa 5 phút dữ liệu và phải chạy lại trong 30 phút nếu Region Singapore gặp sự cố; hệ thống báo cáo nội bộ thì ngừng một ngày cũng được. Minh chọn <b>warm standby</b> ở Region thứ hai cho đặt hàng: Aurora Global Database, một ASG nhỏ chạy sẵn 2 máy, Route 53 failover; và <b>backup and restore</b> cho báo cáo: AWS Backup sao chép sang Region DR mỗi đêm, hạ tầng dựng lại bằng CloudFormation.</p>
<p>Buổi diễn tập đầu tiên thất bại: ASG ở Region DR không scale nổi lên 40 máy vì quota vCPU vẫn mặc định. Minh xin tăng quota, thêm alarm trong Service Quotas, và đưa bước kiểm tra quota vào checklist diễn tập hằng quý.</p>
</div>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li>RPO nói về <b>dữ liệu</b>, RTO nói về <b>thời gian ngừng</b>. Đừng đảo.</li>
<li>"MOST cost-effective" + RTO vài giờ → backup and restore; đừng chọn active/active chỉ vì nó tốt nhất.</li>
<li>Pilot light: máy chủ ứng dụng chưa chạy. Warm standby: đang chạy ở quy mô nhỏ.</li>
<li>Replication không thay được backup (xoá nhầm cũng được sao chép).</li>
<li>CPU cao không thấy bộ nhớ: chỉ số RAM/ổ đĩa của EC2 cần <b>CloudWatch agent</b>.</li>
<li>"Tìm bottleneck giữa các microservice" → X-Ray, không phải CloudTrail hay CloudWatch Logs.</li>
<li>Sửa tay máy đang chạy rồi quên → dùng immutable deploy và drift detection.</li>
</ul></div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"RPO of hours, RTO of 24 hours, lowest cost" → <b>backup and restore</b> (AWS Backup cross-Region).</li>
<li>"Core data replicated, servers started only during a disaster" → <b>pilot light</b>.</li>
<li>"Scaled-down but fully functional copy always running" → <b>warm standby</b>.</li>
<li>"Near-zero RTO and RPO, users in multiple Regions" → <b>multi-site active/active</b>.</li>
<li>"Centrally manage backups across services and accounts; immutable backups" → <b>AWS Backup + Vault Lock</b>.</li>
<li>"Standby Region could not launch enough instances" → <b>tăng service quotas</b> ở Region DR.</li>
<li>"Deploy identical infrastructure to many accounts/Regions" → <b>CloudFormation StackSets</b>.</li>
<li>"Trace requests end to end across microservices" → <b>AWS X-Ray</b>.</li>
<li>"Be notified of AWS events affecting my resources" → <b>AWS Health Dashboard + EventBridge</b>.</li>
</ul></div>
`,
    summary: [
      "RPO = lượng dữ liệu được phép mất; RTO = thời gian được phép ngừng. Chọn chiến lược rẻ nhất đạt cả hai.",
      "Bốn chiến lược theo thứ tự chi phí tăng, RTO/RPO giảm: backup and restore (giờ) → pilot light (chục phút) → warm standby (phút) → multi-site active/active (gần 0).",
      "Pilot light chỉ giữ dữ liệu và hạ tầng lõi, máy ứng dụng tắt; warm standby là bản thu nhỏ đang chạy, nhận traffic ngay.",
      "AWS Backup quản lý backup tập trung, sao chép cross-Region/cross-account, Vault Lock chống xoá; replication không thay thế backup.",
      "Kiểm tra và tăng service quotas ở Region dự phòng; client retry với exponential backoff và jitter khi bị throttling.",
      "IaC (CloudFormation: change set, drift detection, StackSets) và immutable infrastructure (thay máy thay vì sửa máy; blue/green, canary) giữ hạ tầng nhất quán và dễ rollback.",
      "CloudWatch cho metrics/alarms/logs (RAM và ổ đĩa cần agent), X-Ray cho tracing microservices, AWS Health Dashboard cho sự kiện AWS ảnh hưởng tài nguyên của bạn."
    ],
    terms: [
      ["RPO (recovery point objective)", "lượng dữ liệu tối đa chấp nhận mất, tính bằng thời gian"],
      ["RTO (recovery time objective)", "thời gian tối đa chấp nhận hệ thống ngừng"],
      ["backup and restore", "chiến lược DR chỉ giữ bản sao lưu, khôi phục khi cần"],
      ["pilot light", "DR giữ dữ liệu và hạ tầng lõi, máy ứng dụng chưa chạy"],
      ["warm standby", "DR có bản thu nhỏ đang chạy đầy đủ chức năng"],
      ["multi-site active/active", "nhiều Region cùng phục vụ traffic"],
      ["service quota", "hạn mức tài nguyên/tốc độ của một dịch vụ trong account"],
      ["exponential backoff and jitter", "thử lại thưa dần và lệch ngẫu nhiên"],
      ["immutable infrastructure", "hạ tầng bất biến: thay mới thay vì sửa tại chỗ"],
      ["blue/green deployment", "triển khai hai môi trường song song rồi chuyển traffic"],
      ["infrastructure as code (IaC)", "mô tả hạ tầng bằng mã/template"],
      ["drift detection", "phát hiện cấu hình thực tế lệch khỏi template"]
    ]
  },
);

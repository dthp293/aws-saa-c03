/* Bài học — module 3: Design High-Performing Architectures. */
(window.CLF.course = window.CLF.course || []).push(
// ───────────────────────── 3-1 ─────────────────────────
  {
    id: "3-1",
    module: 3,
    title: "Object, file, block: chọn loại lưu trữ và tối ưu hiệu năng Amazon S3",
    mins: 22,
    goals: [
      "Phân biệt object storage, file storage, block storage và đặc tính hiệu năng của từng loại",
      "Chọn đúng Amazon S3, Amazon EBS, Amazon EFS hay Amazon FSx từ yêu cầu trong đề",
      "Biết các kỹ thuật tăng hiệu năng S3: prefix, multipart upload, byte-range fetch, Transfer Acceleration, S3 Express One Zone",
      "Nhận ra dịch vụ lưu trữ nào tự co giãn, dịch vụ nào phải cấp phát trước"
    ],
    html: `
<h3>Ba kiểu lưu trữ: object, file, block</h3>
<p>Ở CLF-C02 bạn chỉ cần nhớ "S3 là object, EBS là block, EFS là file". Ở SAA-C03, đề cho bạn một workload (khối lượng công việc) kèm yêu cầu về độ trễ, thông lượng, số máy truy cập đồng thời, giao thức… và bạn phải chọn loại lưu trữ <b>và cấu hình</b> đáp ứng được.</p>
<table><tr><th>Kiểu</th><th>Dữ liệu được truy cập thế nào</th><th>Dịch vụ AWS</th><th>Hợp với</th></tr>
<tr><td><b>Block</b></td><td>Ổ đĩa thô chia thành khối, hệ điều hành tự format (ext4, NTFS). Độ trễ thấp nhất, sửa từng khối</td><td>Amazon EBS, instance store</td><td>Ổ boot, cơ sở dữ liệu tự cài trên EC2, ứng dụng cần IOPS cao</td></tr>
<tr><td><b>File</b></td><td>Cây thư mục dùng chung qua giao thức mạng (NFS, SMB), có khóa file, nhiều máy cùng mount</td><td>Amazon EFS, Amazon FSx</td><td>Thư mục dùng chung, CMS, home directory, HPC</td></tr>
<tr><td><b>Object</b></td><td>Mỗi object = dữ liệu + metadata + key, truy cập qua API HTTP. Không sửa một phần: ghi lại cả object</td><td>Amazon S3</td><td>Ảnh, video, backup, log, data lake, website tĩnh</td></tr></table>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p><b>Block</b> là ổ cứng gắn riêng cho một máy: nhanh nhất nhưng (gần như) chỉ một máy dùng. <b>File</b> là ổ mạng dùng chung của cả văn phòng: ai cũng mở được cùng một thư mục. <b>Object</b> là kho gửi đồ khổng lồ: đưa món đồ kèm mã số, lấy lại nguyên món bằng mã số, sức chứa gần như vô hạn nhưng không "sửa tại chỗ" được.</p>
</div>

<h3>Đọc yêu cầu để chọn dịch vụ</h3>
<table><tr><th>Từ khóa trong đề</th><th>Chọn</th></tr>
<tr><td>Nhiều EC2 Linux ở nhiều AZ cùng đọc/ghi một thư mục, POSIX, NFS</td><td>Amazon EFS</td></tr>
<tr><td>Windows, SMB, Active Directory, NTFS, DFS</td><td>Amazon FSx for Windows File Server</td></tr>
<tr><td>HPC, machine learning, cần file system song song, độ trễ dưới mili giây</td><td>Amazon FSx for Lustre</td></tr>
<tr><td>Ổ đĩa cho một EC2, database cần IOPS ổn định</td><td>Amazon EBS (gp3, io2 Block Express)</td></tr>
<tr><td>Dữ liệu tạm, cache, scratch, IOPS cực cao, mất cũng không sao</td><td>Instance store</td></tr>
<tr><td>Lưu không giới hạn, truy cập qua HTTP, tĩnh, data lake, rẻ</td><td>Amazon S3</td></tr></table>
<p>Hai bài tiếp theo đi sâu vào EBS (bài 3-2) và EFS/FSx (bài 3-3). Phần còn lại của bài này dành cho S3.</p>

<h3>S3 co giãn thế nào: request rate theo prefix</h3>
<p>S3 không cần cấp phát dung lượng hay thông lượng trước. Hiệu năng của S3 tính theo <b>prefix</b> (phần đầu của key, ví dụ <code>images/2026/</code>). Theo tài liệu hiện tại, S3 hỗ trợ <b>ít nhất 3.500 request PUT/COPY/POST/DELETE hoặc 11.000 request GET/HEAD mỗi giây cho mỗi partitioned prefix</b>, và tự tăng thêm khi lưu lượng tăng.</p>
<p>Vì giới hạn tính theo prefix, cách tăng tổng thông lượng là <b>rải request ra nhiều prefix</b>. Ví dụ 10 prefix đọc song song cho bạn khoảng 10 lần tốc độ đọc. Việc S3 tách partition diễn ra dần dần; trong lúc đó bạn có thể gặp lỗi <code>503 Slow Down</code> và nên retry với exponential backoff.</p>
<p>S3 cho <b>strong read-after-write consistency</b>: sau khi PUT thành công, lần GET kế tiếp luôn thấy dữ liệu mới. Bạn không cần thêm lớp "chờ đồng bộ" trong thiết kế.</p>

<h3>Upload file lớn: multipart upload</h3>
<p><b>Multipart upload</b> chia một object thành nhiều phần, upload song song rồi S3 ghép lại. Lợi ích: nhanh hơn nhờ song song, và khi mạng rớt chỉ cần gửi lại phần bị lỗi.</p>
<ul>
<li>AWS khuyên cân nhắc multipart khi object đạt khoảng <b>100 MB</b>.</li>
<li>Mỗi phần từ <b>5 MiB đến 5 GiB</b>, tối đa <b>10.000 phần</b>; object tối đa hiện là <b>48,8 TiB</b>.</li>
<li>Nên đặt lifecycle rule <i>AbortIncompleteMultipartUpload</i> để dọn các phần upload dở (chúng vẫn bị tính tiền).</li>
</ul>

<h3>Download nhanh: byte-range fetch và cache</h3>
<p><b>Byte-range fetch</b>: dùng header <code>Range</code> để tải nhiều đoạn của một object song song, hoặc chỉ lấy đúng phần cần (ví dụ 1 MB đầu chứa header của file). Đây là "phiên bản download" của multipart upload.</p>
<p>Nếu cùng một nội dung được đọc rất nhiều lần, đừng bắt S3 trả lời mọi request: đặt <b>Amazon CloudFront</b> phía trước để cache ở edge location (người dùng toàn cầu), hoặc <b>Amazon ElastiCache</b> cho dữ liệu nhỏ đọc lặp lại trong ứng dụng.</p>

<h3>Upload từ xa: S3 Transfer Acceleration</h3>
<p><b>S3 Transfer Acceleration</b> là tính năng bật ở mức bucket. Người dùng gửi dữ liệu tới edge location của CloudFront gần họ nhất, rồi dữ liệu đi tiếp về bucket qua mạng riêng của AWS thay vì internet công cộng. Dùng khi <b>người dùng ở khắp thế giới upload về một bucket trung tâm</b> hoặc thường xuyên chuyển hàng GB–TB xuyên lục địa.</p>
<div class="flow"><span>Người dùng ở châu Âu</span><span>Edge location gần nhất</span><span>Mạng backbone AWS</span><span>Bucket ở Singapore</span></div>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p><b>CloudFront</b> tăng tốc <i>phân phối</i> (download, có cache). <b>Transfer Acceleration</b> tăng tốc <i>upload/transfer</i> đường dài tới một bucket, không cache. Đề hỏi "người dùng toàn cầu upload file lớn chậm" thì chọn Transfer Acceleration (thường kết hợp multipart upload), không phải CloudFront.</p>
</div>

<h3>Độ trễ thấp nhất: S3 Express One Zone</h3>
<p><b>S3 Express One Zone</b> là storage class hiệu năng cao, lưu dữ liệu trong <b>một AZ do bạn chọn</b> (trong directory bucket) và cho độ trễ ổn định ở mức <b>một chữ số mili giây</b>. Dùng khi compute (EC2, EKS, EMR, SageMaker AI) nằm cùng AZ và cần đọc/ghi rất nhiều object nhỏ thật nhanh: huấn luyện ML, phân tích tương tác. Đổi lại, dữ liệu không được nhân bản sang AZ khác, nên chỉ để dữ liệu tái tạo được hoặc đã có bản gốc ở S3 Standard.</p>

<h3>Dịch vụ nào tự lớn theo nhu cầu?</h3>
<table><tr><th>Dịch vụ</th><th>Dung lượng</th><th>Hiệu năng</th></tr>
<tr><td>Amazon S3</td><td>Không giới hạn, không cấp phát</td><td>Tự scale theo prefix</td></tr>
<tr><td>Amazon EFS</td><td>Tự co giãn theo số file</td><td>Elastic throughput tự scale</td></tr>
<tr><td>Amazon EBS</td><td>Phải chọn kích thước; tăng được bằng Elastic Volumes, không giảm được</td><td>Chọn IOPS/throughput theo loại volume</td></tr>
<tr><td>Amazon FSx</td><td>Chọn dung lượng và throughput capacity (tăng được sau)</td><td>Theo cấu hình đã chọn</td></tr></table>
<p>Khi đề viết "dữ liệu tăng không đoán trước", "không muốn quản lý dung lượng" (scale to accommodate future needs), ưu tiên S3 hoặc EFS.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Nền tảng BánhNgon cho hàng nghìn tiệm bánh đối tác tải ảnh và video sản phẩm lên. Minh lưu tất cả trong S3 với key dạng <code>&lt;mã-tiệm&gt;/&lt;năm&gt;/…</code> nên request tự rải trên nhiều prefix. Video dài được app upload bằng multipart; các tiệm ở châu Âu dùng endpoint Transfer Acceleration. Khách xem ảnh qua CloudFront nên bucket hầu như chỉ phải trả lời khi cache hết hạn.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"shared file system", "multiple EC2 instances across AZs", Linux → <b>EFS</b>; Windows/SMB → <b>FSx for Windows File Server</b>.</li>
<li>"upload large files from around the world to one bucket" → <b>S3 Transfer Acceleration</b> + multipart upload.</li>
<li>"thousands of requests per second to S3" → rải key trên <b>nhiều prefix</b>.</li>
<li>"single-digit millisecond object access, same AZ as compute" → <b>S3 Express One Zone</b>.</li>
<li>"unpredictable growth, no capacity planning" → <b>S3</b> (object) hoặc <b>EFS</b> (file).</li>
</ul></div>
`,
    summary: [
      "Block (EBS, instance store) cho độ trễ thấp nhất với một máy; file (EFS, FSx) để nhiều máy dùng chung; object (S3) để lưu gần như vô hạn qua API.",
      "S3 scale theo prefix: ít nhất 3.500 request ghi hoặc 11.000 request đọc mỗi giây trên mỗi partitioned prefix; rải key ra nhiều prefix để tăng thông lượng.",
      "Multipart upload (nên dùng từ khoảng 100 MB, phần 5 MiB–5 GiB, tối đa 10.000 phần) và byte-range fetch giúp truyền song song và retry từng phần.",
      "Transfer Acceleration tăng tốc upload đường dài qua edge location; CloudFront tăng tốc phân phối và cache.",
      "S3 Express One Zone: độ trễ một chữ số mili giây trong một AZ, đặt cạnh compute.",
      "S3 và EFS tự co giãn; EBS và FSx phải chọn kích thước/hiệu năng (tăng được sau)."
    ],
    terms: [
      ["object storage", "lưu trữ đối tượng (S3)"],
      ["block storage", "lưu trữ khối (EBS, instance store)"],
      ["file storage", "lưu trữ file dùng chung (EFS, FSx)"],
      ["prefix", "phần đầu của key trong S3, đơn vị để S3 scale request"],
      ["multipart upload", "upload nhiều phần song song"],
      ["byte-range fetch", "tải một đoạn byte của object"],
      ["S3 Transfer Acceleration", "tăng tốc truyền đường dài tới bucket qua edge location"],
      ["S3 Express One Zone", "storage class một AZ, độ trễ một chữ số mili giây"],
      ["strong read-after-write consistency", "đọc ngay sau khi ghi luôn thấy dữ liệu mới"],
      ["throughput", "thông lượng (MB/s)"]
    ]
  },
// ───────────────────────── 3-2 ─────────────────────────
  {
    id: "3-2",
    module: 3,
    title: "Amazon EBS và instance store: chọn volume theo IOPS và throughput",
    mins: 20,
    goals: [
      "Phân biệt IOPS và throughput, biết workload nào cần cái nào",
      "Chọn đúng loại volume EBS: gp3, gp2, io2 Block Express, io1, st1, sc1",
      "Biết khi nào dùng instance store và rủi ro mất dữ liệu của nó",
      "Hiểu các giới hạn thiết kế: một AZ, Multi-Attach, EBS-optimized, Elastic Volumes"
    ],
    html: `
<h3>IOPS và throughput: hai thước đo khác nhau</h3>
<p><b>IOPS</b> (input/output operations per second) là số thao tác đọc/ghi mỗi giây: quan trọng với workload giao dịch gồm rất nhiều thao tác nhỏ, ngẫu nhiên (database OLTP). <b>Throughput</b> (MiB/s) là lượng dữ liệu chuyển mỗi giây: quan trọng với workload đọc/ghi tuần tự khối lớn (big data, log, data warehouse).</p>
<p>AWS chia EBS đúng theo hai nhóm đó: volume <b>SSD</b> tối ưu cho workload giao dịch, thước đo chính là IOPS; volume <b>HDD</b> tối ưu cho workload streaming lớn, thước đo chính là throughput.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>IOPS giống số lượt shipper đi giao mỗi giờ, throughput giống tổng số ký hàng giao được mỗi giờ. Giao nghìn phong bì nhỏ cần nhiều lượt (IOPS). Chuyển vài kiện hàng khổng lồ cần xe tải lớn (throughput).</p>
</div>

<h3>Các loại volume EBS</h3>
<table><tr><th>Loại</th><th>Hiệu năng tối đa mỗi volume</th><th>Dùng khi</th></tr>
<tr><td><b>gp3</b> (General Purpose SSD)</td><td>80.000 IOPS, 2.000 MiB/s; 1 GiB–64 TiB</td><td>Mặc định cho hầu hết workload: boot, dev/test, database vừa</td></tr>
<tr><td><b>gp2</b> (thế hệ trước)</td><td>16.000 IOPS, 250 MiB/s</td><td>Hệ thống cũ; IOPS phụ thuộc kích thước</td></tr>
<tr><td><b>io2 Block Express</b> (Provisioned IOPS SSD)</td><td>256.000 IOPS, 4.000 MiB/s; 4 GiB–64 TiB</td><td>Database quan trọng cần độ trễ dưới mili giây ổn định, độ bền 99,999%</td></tr>
<tr><td><b>io1</b></td><td>64.000 IOPS, 1.000 MiB/s</td><td>Thế hệ trước của io2</td></tr>
<tr><td><b>st1</b> (Throughput Optimized HDD)</td><td>500 MiB/s, 500 IOPS</td><td>Big data, data warehouse, xử lý log: đọc tuần tự, truy cập thường xuyên</td></tr>
<tr><td><b>sc1</b> (Cold HDD)</td><td>250 MiB/s, 250 IOPS</td><td>Dữ liệu ít truy cập, cần giá lưu trữ thấp nhất</td></tr></table>
<p>Volume HDD (st1, sc1) <b>không dùng làm boot volume</b> được và có kích thước 125 GiB–16 TiB.</p>

<h3>gp3 và gp2: tách hiệu năng khỏi dung lượng</h3>
<p><b>gp3</b> luôn có mức nền <b>3.000 IOPS và 125 MiB/s</b>, đã gồm trong giá lưu trữ, <b>bất kể kích thước</b>. Cần hơn thì mua thêm IOPS và throughput độc lập với dung lượng.</p>
<p><b>gp2</b> thì IOPS gắn với dung lượng: <b>3 IOPS mỗi GiB</b>, volume nhỏ dùng burst credit để tăng tạm lên 3.000 IOPS. Muốn nhiều IOPS hơn trên gp2 bạn buộc phải tăng dung lượng dù không cần chỗ. Vì vậy đề hỏi "tăng hiệu năng mà không tăng dung lượng, tiết kiệm nhất" thường có đáp án là <b>chuyển gp2 sang gp3</b>.</p>
<p>Tài liệu EBS hiện còn có <b>Adaptive Volumes</b> (gp3a, io2a): chỉ tính tiền phần dung lượng thực dùng. Đây là tính năng mới; hãy nắm ý chính, đề thi chủ yếu vẫn xoay quanh gp3, io2, st1, sc1.</p>

<h3>Provisioned IOPS: khi nào mới cần io2</h3>
<p>Chọn <b>io2 Block Express</b> khi đề có một trong các tín hiệu: cần <b>hơn 80.000 IOPS</b> hoặc hơn 2.000 MiB/s trên một volume; cần độ trễ <b>dưới mili giây ổn định</b>; database quan trọng (SAP HANA, Oracle, SQL Server) cần IOPS duy trì liên tục; cần độ bền volume cao hơn. Mức 256.000 IOPS chỉ đạt được trên instance <b>Nitro</b>.</p>
<p>Muốn dùng hết IOPS đã mua, instance phải là <b>EBS-optimized</b> (có băng thông riêng tới EBS) và bản thân instance type cũng có trần IOPS/throughput riêng. Một volume rất nhanh gắn vào instance nhỏ sẽ bị instance "bóp" lại.</p>

<h3>Instance store: nhanh nhất nhưng tạm thời</h3>
<p><b>Instance store</b> là ổ đĩa gắn vật lý ngay trên máy chủ chứa instance, cho IOPS rất cao và độ trễ rất thấp, <b>không tính thêm tiền</b> (đã nằm trong giá instance). Chỉ một số instance type có.</p>
<p>Dữ liệu trên instance store <b>còn nguyên khi reboot</b>, nhưng <b>mất khi instance bị stop, hibernate hoặc terminate</b> (và khi ổ đĩa vật lý hỏng). Vì vậy chỉ dùng cho buffer, cache, scratch, dữ liệu tạm hoặc dữ liệu đã được nhân bản ở nơi khác (ví dụ các node của một cụm phân tán).</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Đề mô tả "cần IOPS cực cao cho dữ liệu tạm, có thể tạo lại" → instance store là đáp án rẻ và nhanh nhất. Nhưng nếu đề thêm "dữ liệu phải còn sau khi instance stop" thì instance store sai ngay, phải dùng EBS.</p>
</div>

<h3>Giới hạn thiết kế của EBS</h3>
<ul>
<li><b>Một AZ</b>: volume chỉ gắn được vào instance trong cùng AZ. Muốn sang AZ khác: tạo snapshot rồi tạo volume mới từ snapshot. (Tài liệu hiện có thêm tùy chọn Multi-AZ volume cho gp3 và io2, nhân bản đồng bộ sang AZ thứ hai.)</li>
<li><b>Multi-Attach</b>: chỉ volume <b>Provisioned IOPS</b> (io1, io2) mới gắn đồng thời được vào nhiều instance, tối đa 16 instance Nitro <b>trong cùng một AZ</b>, và ứng dụng phải tự quản lý ghi đồng thời (cluster-aware). Đây không phải "file system dùng chung": cần chia sẻ file thì dùng EFS/FSx.</li>
<li><b>Elastic Volumes</b>: tăng kích thước, đổi loại, đổi IOPS/throughput khi volume đang dùng, không downtime. Không giảm kích thước được.</li>
<li><b>RAID 0</b> gộp nhiều volume để vượt trần hiệu năng của một volume (đổi lại, hỏng một volume là hỏng cả mảng).</li>
</ul>

<h3>Snapshot và hiệu năng khởi tạo</h3>
<p>Snapshot lưu trong S3, theo kiểu incremental (chỉ phần thay đổi). Volume tạo từ snapshot được nạp dữ liệu dần (lazy load) nên lần đọc đầu mỗi block có thể chậm. Khi cần hiệu năng đầy đủ ngay lập tức (ví dụ dựng lại môi trường khi scale hoặc khôi phục), bật <b>Fast Snapshot Restore</b> cho snapshot đó.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hệ thống báo cáo cũ của BánhNgon chạy PostgreSQL tự cài trên EC2 với volume gp2 500 GiB, giờ cao điểm bị nghẽn I/O. Thay vì tăng lên 2 TiB chỉ để lấy thêm IOPS, Minh đổi sang gp3 bằng Elastic Volumes (không downtime) và đặt 9.000 IOPS. Còn cụm xử lý ảnh thì ghi file tạm ra instance store NVMe: nhanh, miễn phí, và mất cũng chẳng sao vì ảnh gốc nằm trong S3.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"sustained IOPS", "sub-millisecond latency", "mission-critical database" → <b>io2 Block Express</b>.</li>
<li>"general purpose", "cost-effective", "increase IOPS without increasing size" → <b>gp3</b>.</li>
<li>"large sequential", "throughput-intensive", "big data, log processing", "frequently accessed" → <b>st1</b>; "infrequently accessed, lowest cost" → <b>sc1</b>.</li>
<li>"temporary data", "highest IOPS", "data can be lost" → <b>instance store</b>.</li>
<li>"attach one volume to several instances in the same AZ" → <b>io1/io2 Multi-Attach</b>; khác AZ hoặc cần file → <b>EFS</b>.</li>
</ul></div>
`,
    summary: [
      "SSD (gp3, io2) tối ưu IOPS cho workload giao dịch; HDD (st1, sc1) tối ưu throughput cho workload tuần tự và không làm boot volume được.",
      "gp3 có nền 3.000 IOPS và 125 MiB/s bất kể kích thước, mua thêm hiệu năng độc lập với dung lượng (tối đa 80.000 IOPS, 2.000 MiB/s); gp2 là 3 IOPS mỗi GiB.",
      "io2 Block Express: tới 256.000 IOPS, 4.000 MiB/s, độ trễ dưới mili giây, cho database quan trọng.",
      "Instance store miễn phí và nhanh nhất nhưng mất dữ liệu khi stop, hibernate, terminate; chỉ giữ khi reboot.",
      "EBS nằm trong một AZ; Multi-Attach chỉ có ở io1/io2, tối đa 16 instance cùng AZ.",
      "Elastic Volumes cho phép tăng kích thước, đổi loại và hiệu năng không downtime; không giảm kích thước được."
    ],
    terms: [
      ["IOPS", "số thao tác đọc/ghi mỗi giây"],
      ["throughput", "thông lượng, MiB mỗi giây"],
      ["General Purpose SSD (gp3)", "SSD đa dụng, hiệu năng tách khỏi dung lượng"],
      ["Provisioned IOPS SSD (io2)", "SSD cấp phát IOPS cho database quan trọng"],
      ["Throughput Optimized HDD (st1)", "HDD tối ưu thông lượng cho dữ liệu tuần tự"],
      ["Cold HDD (sc1)", "HDD giá thấp nhất cho dữ liệu ít truy cập"],
      ["instance store", "ổ đĩa tạm gắn vật lý trên host"],
      ["EBS Multi-Attach", "gắn một volume io1/io2 vào nhiều instance cùng AZ"],
      ["EBS-optimized instance", "instance có băng thông riêng tới EBS"],
      ["Elastic Volumes", "đổi kích thước, loại, hiệu năng volume khi đang chạy"]
    ]
  },
// ───────────────────────── 3-3 ─────────────────────────
  {
    id: "3-3",
    module: 3,
    title: "File storage dùng chung: Amazon EFS và họ Amazon FSx",
    mins: 20,
    goals: [
      "Cấu hình Amazon EFS đúng với workload: performance mode và throughput mode",
      "Phân biệt bốn file system của Amazon FSx và từ khóa nhận diện từng loại",
      "Chọn file system theo giao thức (NFS, SMB, Lustre, iSCSI) và hệ điều hành",
      "Thiết kế lưu trữ file cho HPC và machine learning kết hợp với Amazon S3"
    ],
    html: `
<h3>Khi nào cần file system dùng chung</h3>
<p>Một fleet web server sau load balancer cần đọc chung thư mục upload; một nhóm phân tích cần cùng mở một bộ dữ liệu; ứng dụng cũ ghi file theo đường dẫn và không sửa code được để gọi API S3. Đó là lúc cần <b>file storage</b>: nhiều máy mount cùng lúc, có cây thư mục, quyền POSIX hoặc NTFS, khóa file.</p>
<p>AWS có hai họ: <b>Amazon EFS</b> (NFS cho Linux, serverless, tự co giãn) và <b>Amazon FSx</b> (bốn file system quen thuộc được AWS vận hành hộ).</p>

<h3>Amazon EFS: NFS serverless cho Linux</h3>
<ul>
<li>Giao thức <b>NFSv4</b> (4.0 và 4.1). <b>Không hỗ trợ EC2 chạy Windows</b>.</li>
<li>File system <b>Regional</b> lưu dữ liệu trên nhiều AZ (khuyên dùng); <b>One Zone</b> rẻ hơn nhưng chỉ một AZ.</li>
<li>Mỗi AZ có một <b>mount target</b>; EC2, ECS, EKS, Lambda ở các AZ khác nhau cùng mount được.</li>
<li>Dung lượng <b>tự tăng giảm</b> theo file, không cấp phát trước.</li>
<li>Truy cập được từ on-premises qua Direct Connect hoặc Site-to-Site VPN.</li>
</ul>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>EFS giống một ổ mạng "co giãn như dây thun": bỏ thêm file thì ổ tự to ra, xóa đi thì tự nhỏ lại, và mọi máy Linux trong VPC đều cắm vào dùng chung được.</p>
</div>

<h3>Cấu hình hiệu năng EFS</h3>
<p><b>Performance mode</b>: <i>General Purpose</i> (mặc định, độ trễ thấp nhất) và <i>Max I/O</i> (thế hệ trước, độ trễ cao hơn). AWS hiện khuyên <b>luôn dùng General Purpose</b>.</p>
<p><b>Throughput mode</b> quyết định thông lượng bạn có:</p>
<table><tr><th>Mode</th><th>Cách hoạt động</th><th>Dùng khi</th></tr>
<tr><td><b>Elastic</b> (khuyên dùng, mặc định)</td><td>Tự tăng giảm theo nhu cầu, trả theo lượng dữ liệu đọc/ghi</td><td>Workload thất thường (spiky), khó dự đoán</td></tr>
<tr><td><b>Provisioned</b></td><td>Bạn đặt mức throughput cố định, không phụ thuộc dung lượng</td><td>Biết rõ nhu cầu và nhu cầu đều đặn</td></tr>
<tr><td><b>Bursting</b></td><td>Throughput tỉ lệ với dung lượng đang lưu, có burst credit</td><td>Muốn throughput lớn dần theo lượng dữ liệu</td></tr></table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>File system Bursting chứa ít dữ liệu nhưng bị đọc/ghi nhiều sẽ <b>cạn burst credit</b> và chậm hẳn. Cách sửa đúng là chuyển sang <b>Elastic</b> (hoặc Provisioned) throughput, không phải "nhét thêm file giả cho to ra" hay đổi sang Max I/O.</p>
</div>

<h3>Amazon FSx for Windows File Server</h3>
<p>File server Windows thật, do AWS vận hành: giao thức <b>SMB</b>, tích hợp <b>Microsoft Active Directory</b> để xác thực, hỗ trợ NTFS ACL, DFS Namespaces, shadow copy. Có Single-AZ và <b>Multi-AZ</b> (file server dự phòng ở AZ khác, tự failover). Đây là đáp án cho mọi câu "lift-and-shift ứng dụng Windows cần shared storage", "SMB", "home directory cho người dùng AD".</p>

<h3>Amazon FSx for Lustre</h3>
<p><b>Lustre</b> là file system song song cho workload cần tốc độ: <b>HPC, machine learning, xử lý video, mô hình tài chính</b>. Nó cho độ trễ dưới mili giây, thông lượng tới nhiều TB mỗi giây và hàng triệu IOPS; tương thích POSIX nên ứng dụng Linux dùng ngay.</p>
<p>Điểm hay bị hỏi: <b>liên kết với S3</b>. Khi gắn với một bucket, FSx for Lustre hiển thị các object S3 thành file, nạp dữ liệu khi được đọc, và có thể ghi kết quả ngược về S3. Mẫu thiết kế: dữ liệu nằm lâu dài trong S3 (rẻ), khi cần tính toán thì dựng Lustre để xử lý thật nhanh.</p>
<ul>
<li><b>Scratch</b>: lưu tạm, xử lý ngắn hạn; dữ liệu không được nhân bản, mất nếu file server hỏng.</li>
<li><b>Persistent</b>: lưu dài hạn; dữ liệu được nhân bản, file server hỏng được thay tự động.</li>
</ul>

<h3>FSx for NetApp ONTAP và FSx for OpenZFS</h3>
<table><tr><th>File system</th><th>Giao thức</th><th>Từ khóa trong đề</th></tr>
<tr><td><b>FSx for NetApp ONTAP</b></td><td>NFS, SMB, iSCSI (đa giao thức)</td><td>Đang dùng NetApp on-premises; cần cả Linux lẫn Windows truy cập cùng dữ liệu; SnapMirror, dedup, nén</td></tr>
<tr><td><b>FSx for OpenZFS</b></td><td>NFS</td><td>Đang dùng ZFS hoặc file server Linux; cần độ trễ rất thấp, snapshot, clone</td></tr></table>
<p>Quy tắc: chuyển một hệ thống lưu trữ có sẵn lên AWS với <b>ít thay đổi nhất</b> thì chọn FSx cùng "họ" với hệ thống đó.</p>

<h3>Bảng chọn nhanh file storage</h3>
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Linux, NFS, nhiều AZ, tự co giãn, ít vận hành nhất</td><td>Amazon EFS</td></tr>
<tr><td>Windows, SMB, Active Directory</td><td>FSx for Windows File Server</td></tr>
<tr><td>HPC/ML, song song, xử lý dữ liệu trong S3</td><td>FSx for Lustre</td></tr>
<tr><td>Cả NFS và SMB (và iSCSI) trên cùng dữ liệu; NetApp</td><td>FSx for NetApp ONTAP</td></tr>
<tr><td>ZFS, NFS độ trễ cực thấp</td><td>FSx for OpenZFS</td></tr>
<tr><td>Container (ECS/EKS/Fargate) hoặc Lambda cần lưu file bền vững dùng chung</td><td>Amazon EFS</td></tr></table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Cổng quản trị nội dung của BánhNgon chạy trên 6 EC2 Linux ở 3 AZ, cùng đọc/ghi thư mục <code>/media</code>: Minh dùng EFS Regional với Elastic throughput vì lượng truy cập tăng vọt mỗi dịp lễ. Phòng kế toán vẫn dùng phần mềm Windows cần ổ <code>\\\\share</code> và đăng nhập bằng AD: FSx for Windows File Server Multi-AZ. Nhóm data science huấn luyện mô hình gợi ý bánh trên 40 TB ảnh trong S3: FSx for Lustre scratch gắn với bucket, chạy xong thì xóa.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"POSIX", "NFS", "Linux instances in multiple AZs", "scales automatically" → <b>EFS</b>.</li>
<li>"SMB", "Windows", "Active Directory", "DFS" → <b>FSx for Windows File Server</b>.</li>
<li>"HPC", "parallel file system", "sub-millisecond", "process data in S3" → <b>FSx for Lustre</b>.</li>
<li>"multi-protocol NFS and SMB", "NetApp" → <b>FSx for NetApp ONTAP</b>.</li>
<li>"EFS throughput drops after burst credits are used" → đổi sang <b>Elastic throughput</b>.</li>
</ul></div>
`,
    summary: [
      "EFS: NFSv4 cho Linux, Regional trên nhiều AZ, dung lượng tự co giãn; không dùng được cho EC2 Windows.",
      "EFS: luôn dùng General Purpose performance mode; Elastic throughput cho workload thất thường, Provisioned khi biết rõ nhu cầu, Bursting khi muốn throughput theo dung lượng.",
      "FSx for Windows File Server: SMB + Active Directory, có Multi-AZ.",
      "FSx for Lustre: file system song song cho HPC/ML, độ trễ dưới mili giây, liên kết trực tiếp với bucket S3; scratch cho tạm thời, persistent cho lâu dài.",
      "FSx for NetApp ONTAP: đa giao thức NFS/SMB/iSCSI; FSx for OpenZFS: NFS độ trễ rất thấp cho hệ thống ZFS/Linux.",
      "Di chuyển với ít thay đổi nhất: chọn FSx cùng họ với hệ thống lưu trữ đang dùng."
    ],
    terms: [
      ["NFS", "giao thức chia sẻ file của Linux/Unix"],
      ["SMB", "giao thức chia sẻ file của Windows"],
      ["mount target", "điểm gắn EFS trong mỗi AZ"],
      ["Elastic throughput", "throughput EFS tự co giãn theo nhu cầu"],
      ["Provisioned throughput", "throughput EFS đặt cố định"],
      ["burst credits", "tín dụng tăng tốc tạm thời của Bursting mode"],
      ["parallel file system", "file system song song (Lustre) cho HPC"],
      ["scratch file system", "file system Lustre tạm, không nhân bản"],
      ["multi-protocol access", "truy cập cùng dữ liệu qua NFS và SMB"],
      ["POSIX-compliant", "tuân theo chuẩn file của Linux/Unix"]
    ]
  },
// ───────────────────────── 3-4 ─────────────────────────
  {
    id: "3-4",
    module: 3,
    title: "Hybrid storage và chuyển dữ liệu: Storage Gateway, DataSync, Snow Family, Transfer Family",
    mins: 20,
    goals: [
      "Chọn đúng loại AWS Storage Gateway cho nhu cầu lưu trữ lai (hybrid)",
      "Phân biệt AWS DataSync (chuyển dữ liệu) với Storage Gateway (truy cập liên tục từ on-premises)",
      "Ước lượng khi nào chuyển online, khi nào phải chuyển offline theo dung lượng và băng thông",
      "Biết vai trò của AWS Transfer Family và AWS Snow Family trong đề thi"
    ],
    html: `
<h3>Hai bài toán khác nhau: "dùng chung" và "chuyển đi"</h3>
<p>Doanh nghiệp có data center riêng thường gặp hai nhu cầu:</p>
<ul>
<li><b>Hybrid storage</b>: ứng dụng on-premises tiếp tục chạy, nhưng dữ liệu nằm (hoặc được sao lưu) trên AWS. Cần một "cây cầu" hoạt động liên tục → <b>AWS Storage Gateway</b>.</li>
<li><b>Data transfer / migration</b>: chép một lượng dữ liệu lớn lên AWS một lần hoặc theo lịch → <b>AWS DataSync</b> (online), <b>AWS Snow Family</b> (offline), <b>AWS Transfer Family</b> (đối tác gửi file qua SFTP).</li>
</ul>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Storage Gateway giống cái vòi nước nối nhà bạn với hồ chứa của thành phố: mở vòi là dùng, nước thật ra nằm ở hồ. DataSync giống xe bồn chạy trên đường cao tốc chở nước từ giếng nhà bạn ra hồ. Snow Family là khi đường quá hẹp: chất nước lên thùng rồi gửi bưu điện.</p>
</div>

<h3>AWS Storage Gateway: bốn kiểu gateway</h3>
<p>Gateway là một máy ảo (VMware ESXi, Hyper-V, KVM), thiết bị phần cứng, hoặc EC2. Ứng dụng on-premises nói chuyện với nó bằng giao thức lưu trữ chuẩn, còn dữ liệu được đẩy lên AWS; gateway giữ <b>cache cục bộ</b> để truy cập nhanh.</p>
<table><tr><th>Loại</th><th>Giao thức phía on-premises</th><th>Dữ liệu nằm ở</th><th>Dùng khi</th></tr>
<tr><td><b>Amazon S3 File Gateway</b></td><td>NFS, SMB</td><td>Object trong S3 (mỗi file = một object)</td><td>Thay file server bằng S3; đưa file lên S3 để phân tích; backup dạng file</td></tr>
<tr><td><b>Volume Gateway – cached</b></td><td>iSCSI</td><td>Dữ liệu chính ở S3, dữ liệu hay dùng cache tại chỗ</td><td>Giảm lưu trữ tại chỗ nhưng vẫn truy cập nhanh phần hay dùng</td></tr>
<tr><td><b>Volume Gateway – stored</b></td><td>iSCSI</td><td>Toàn bộ dữ liệu tại chỗ, snapshot bất đồng bộ lên S3</td><td>Cần độ trễ thấp cho toàn bộ dữ liệu, backup ngoài site</td></tr>
<tr><td><b>Tape Gateway</b></td><td>iSCSI VTL (thư viện băng từ ảo)</td><td>S3, lưu trữ dài hạn ở S3 Glacier</td><td>Thay băng từ vật lý, giữ nguyên phần mềm backup</td></tr></table>
<p><b>Amazon FSx File Gateway</b> (cache tại chỗ cho FSx for Windows File Server) <b>không còn mở cho khách hàng mới</b>; bạn có thể vẫn thấy tên này trong tài liệu cũ.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Giữ nguyên phần mềm backup băng từ" → Tape Gateway. "Ứng dụng cần block storage iSCSI" → Volume Gateway. "Người dùng mở file qua SMB/NFS, dữ liệu phải thành object S3 để dịch vụ khác dùng" → S3 File Gateway. Ba câu này chỉ khác nhau ở giao thức.</p>
</div>

<h3>AWS DataSync: chuyển dữ liệu online</h3>
<p><b>DataSync</b> chép file/object giữa on-premises (NFS, SMB, HDFS, object storage), cloud khác và các dịch vụ lưu trữ AWS (S3, EFS, mọi loại FSx), và giữa các dịch vụ AWS với nhau.</p>
<ul>
<li>Cài <b>DataSync agent</b> ở on-premises (không cần agent khi chuyển giữa các dịch vụ AWS trong cùng account).</li>
<li>Giao thức riêng, chạy song song đa luồng nên nhanh hơn công cụ tự viết.</li>
<li>Tự mã hóa khi truyền và <b>luôn kiểm tra tính toàn vẹn</b> dữ liệu.</li>
<li><b>Lên lịch</b> chạy định kỳ, <b>lọc</b> file, <b>giới hạn băng thông</b> để không chiếm hết đường truyền giờ làm việc.</li>
<li>Giữ metadata và quyền của file.</li>
</ul>
<p>So sánh nhanh: <b>DataSync = di chuyển/đồng bộ</b> (xong việc thì thôi). <b>Storage Gateway = truy cập thường trực</b>. Mẫu phổ biến: dùng DataSync chuyển dữ liệu cũ lên S3, sau đó dùng S3 File Gateway để người dùng tại chỗ tiếp tục làm việc.</p>

<h3>Tính toán: online hay offline?</h3>
<p>Đề thi cho dung lượng và băng thông để bạn tự ước lượng. Công thức nhẩm: 1 Gbps chạy hết công suất chuyển được khoảng 10 TB mỗi ngày; 100 Mbps khoảng 1 TB mỗi ngày.</p>
<table><tr><th>Tình huống</th><th>Chọn</th></tr>
<tr><td>50 TB, đường 1 Gbps, hạn 2 tuần</td><td>DataSync qua Direct Connect hoặc internet</td></tr>
<tr><td>80 TB, đường 100 Mbps dùng chung, hạn 1 tuần</td><td>Thiết bị offline (Snowball Edge)</td></tr>
<tr><td>Đồng bộ hằng đêm vài trăm GB thay đổi</td><td>DataSync theo lịch</td></tr>
<tr><td>Nơi không có mạng ổn định (tàu, mỏ, vùng xa)</td><td>Snowball Edge</td></tr></table>

<h3>AWS Snow Family</h3>
<p>Exam guide vẫn liệt kê <b>AWS Snow Family</b>. Thiết bị còn lại là <b>AWS Snowball Edge</b>: một hộp chắc chắn có lưu trữ và compute, AWS gửi tới bạn, bạn chép dữ liệu vào rồi gửi trả để AWS nạp vào S3. Có hai cấu hình: <b>Storage Optimized 210 TB</b> và <b>Compute Optimized</b> (chạy EC2 tại biên khi không có kết nối). Dữ liệu luôn được mã hóa.</p>
<p>Lưu ý thực tế: tài liệu AWS hiện ghi Snowball Edge <b>không còn mở cho khách hàng mới</b> và trang sản phẩm thông báo ngừng hỗ trợ tại các Region thương mại từ 31/12/2026; AWS gợi ý DataSync cho chuyển online, <b>AWS Data Transfer Terminal</b> (địa điểm vật lý để bạn mang thiết bị lưu trữ tới upload qua đường truyền tốc độ cao) cho chuyển vật lý, và AWS Outposts cho edge computing. Trong đề thi, hãy vẫn hiểu Snow Family theo nghĩa cổ điển: <b>chuyển offline khi dữ liệu quá lớn so với băng thông</b>.</p>

<h3>AWS Transfer Family: SFTP/FTPS/FTP/AS2 vào S3 hoặc EFS</h3>
<p>Đối tác của bạn đã quen gửi file qua <b>SFTP</b> và không muốn đổi. <b>AWS Transfer Family</b> cho bạn một endpoint SFTP, FTPS, FTP hoặc AS2 được quản lý hoàn toàn, lưu file thẳng vào <b>Amazon S3</b> hoặc <b>Amazon EFS</b>. Bạn giữ nguyên hostname (qua Route 53), tài khoản người dùng (service managed hoặc identity provider riêng) nên phía đối tác không phải thay đổi gì. Endpoint có thể công khai hoặc nằm trong VPC.</p>

<h3>Bảo mật điểm tiếp nhận dữ liệu</h3>
<ul>
<li>DataSync và Storage Gateway hỗ trợ <b>VPC endpoint</b> để dữ liệu không đi qua internet công cộng (kết hợp Direct Connect/VPN).</li>
<li>Transfer Family endpoint trong VPC: giới hạn nguồn bằng security group; FTP chỉ dùng được với endpoint VPC nội bộ, không dùng được cho endpoint internet-facing.</li>
<li>Dữ liệu đích mã hóa bằng SSE-S3/SSE-KMS; quyền ghi cấp qua IAM role tối thiểu.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon mua lại một chuỗi tiệm có file server 30 TB ở Đà Nẵng, đường truyền 500 Mbps. Minh cài DataSync agent, giới hạn băng thông ban ngày, chạy hết tốc lực ban đêm: khoảng hai tuần là xong, dữ liệu được kiểm tra toàn vẹn tự động. Sau đó nhân viên ở đó vẫn mở ổ <code>S:</code> như cũ qua S3 File Gateway. Còn các nhà cung cấp bột mì tiếp tục gửi hóa đơn qua SFTP, giờ là endpoint Transfer Family ghi thẳng vào S3.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"on-premises applications need NFS/SMB access to data stored in S3", "local cache" → <b>S3 File Gateway</b>.</li>
<li>"iSCSI block volumes backed by AWS" → <b>Volume Gateway</b>; "replace physical tapes" → <b>Tape Gateway</b>.</li>
<li>"migrate/replicate file data online", "scheduled", "data integrity verification" → <b>DataSync</b>.</li>
<li>"limited bandwidth", "petabytes/tens of TB within days", "no connectivity" → <b>Snow Family (Snowball Edge)</b>.</li>
<li>"partners use SFTP, no changes on their side" → <b>AWS Transfer Family</b>.</li>
</ul></div>
`,
    summary: [
      "Storage Gateway = cầu nối thường trực: S3 File Gateway (NFS/SMB → object S3), Volume Gateway (iSCSI; cached hoặc stored), Tape Gateway (VTL → S3 Glacier).",
      "DataSync = chuyển/đồng bộ online: agent tại chỗ, song song, mã hóa, luôn kiểm tra toàn vẹn, lên lịch và giới hạn băng thông.",
      "So dung lượng với băng thông: 1 Gbps ≈ 10 TB/ngày; quá hạn thì chuyển offline bằng Snowball Edge.",
      "Snowball Edge có cấu hình Storage Optimized 210 TB và Compute Optimized; hiện không còn mở cho khách hàng mới nhưng vẫn nằm trong phạm vi đề.",
      "Transfer Family cung cấp SFTP, FTPS, FTP, AS2 được quản lý, lưu vào S3 hoặc EFS, đối tác không phải đổi gì.",
      "FSx File Gateway không còn mở cho khách hàng mới."
    ],
    terms: [
      ["hybrid storage", "lưu trữ lai giữa on-premises và cloud"],
      ["S3 File Gateway", "gateway đưa file NFS/SMB thành object S3"],
      ["Volume Gateway", "gateway cấp ổ iSCSI lưu trên AWS"],
      ["cached volumes", "dữ liệu chính ở S3, cache phần hay dùng tại chỗ"],
      ["stored volumes", "toàn bộ dữ liệu tại chỗ, snapshot lên S3"],
      ["virtual tape library (VTL)", "thư viện băng từ ảo của Tape Gateway"],
      ["DataSync agent", "máy ảo đọc dữ liệu on-premises cho DataSync"],
      ["bandwidth throttling", "giới hạn băng thông khi truyền"],
      ["offline data transfer", "chuyển dữ liệu bằng thiết bị vật lý"],
      ["SFTP", "giao thức truyền file qua SSH"]
    ]
  },
// ───────────────────────── 3-5 ─────────────────────────
  {
    id: "3-5",
    module: 3,
    title: "Chọn compute hiệu năng cao: EC2, Lambda, container, AWS Batch, Amazon EMR",
    mins: 24,
    goals: [
      "Chọn họ EC2 instance type và tính năng mạng (placement group, ENA, EFA) theo workload",
      "Định cỡ AWS Lambda: memory, thời gian chạy, concurrency",
      "Phân biệt Amazon ECS, Amazon EKS, AWS Fargate và khi nào dùng từng loại",
      "Nhận ra bài toán của AWS Batch và Amazon EMR",
      "Biết các lựa chọn compute tại biên: Local Zones, Wavelength, Outposts, edge functions"
    ],
    html: `
<h3>Bản đồ compute của AWS</h3>
<table><tr><th>Lựa chọn</th><th>Bạn quản lý</th><th>Hợp với</th></tr>
<tr><td><b>Amazon EC2</b></td><td>OS, vá lỗi, scaling</td><td>Toàn quyền kiểm soát, phần mềm cũ, license riêng, GPU, HPC</td></tr>
<tr><td><b>Container trên ECS/EKS + EC2</b></td><td>Cụm EC2 chạy container</td><td>Microservices cần tùy biến host, GPU, giá tối ưu khi chạy đều</td></tr>
<tr><td><b>AWS Fargate</b></td><td>Chỉ container image và cấu hình task</td><td>Container không muốn quản lý server</td></tr>
<tr><td><b>AWS Lambda</b></td><td>Chỉ code</td><td>Xử lý theo sự kiện, chạy ngắn, tải thất thường</td></tr>
<tr><td><b>AWS Batch</b></td><td>Định nghĩa job và hàng đợi</td><td>Job hàng loạt, chạy lâu, không cần phản hồi ngay</td></tr>
<tr><td><b>Amazon EMR</b></td><td>Cấu hình cụm, code Spark/Hadoop</td><td>Xử lý big data bằng framework mã nguồn mở</td></tr></table>
<p>Câu "LEAST operational overhead" nghiêng về phía dưới bảng (serverless/managed); câu "cần kiểm soát OS" hoặc "không sửa ứng dụng" nghiêng về EC2.</p>

<h3>Họ EC2 instance type</h3>
<table><tr><th>Họ</th><th>Ví dụ</th><th>Workload</th></tr>
<tr><td>General purpose</td><td>M, T</td><td>Cân bằng CPU/RAM/mạng: web server, app server, môi trường dev</td></tr>
<tr><td>Compute optimized</td><td>C</td><td>CPU nặng: batch, encode video, game server, mô hình khoa học</td></tr>
<tr><td>Memory optimized</td><td>R, X</td><td>Xử lý tập dữ liệu lớn trong RAM: database in-memory, cache, phân tích thời gian thực</td></tr>
<tr><td>Storage optimized</td><td>I, D</td><td>Đọc/ghi tuần tự hoặc IOPS rất cao trên đĩa cục bộ: NoSQL, data warehouse, HDFS</td></tr>
<tr><td>Accelerated computing</td><td>P, G</td><td>GPU/bộ tăng tốc: huấn luyện ML, render đồ họa</td></tr>
<tr><td>HPC optimized</td><td>Hpc</td><td>Mô phỏng quy mô lớn, tính toán liên kết chặt</td></tr></table>
<p><b>Burstable (họ T)</b> có mức CPU nền và tích lũy <b>CPU credit</b> khi nhàn rỗi để dùng lúc cao điểm. Hợp với tải thấp, thỉnh thoảng tăng vọt. Tải CPU cao liên tục thì chọn M hoặc C, vì instance T ở chế độ unlimited sẽ bị tính thêm tiền khi vượt nền kéo dài.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Chọn instance giống chọn xe: xe tải chở nặng (memory), xe đua (compute), xe đông lạnh chuyên dụng (GPU), xe máy tiết kiệm đi lại lặt vặt (T). Không có xe "tốt nhất", chỉ có xe đúng việc.</p>
</div>

<h3>Placement group và mạng tốc độ cao</h3>
<table><tr><th>Placement group</th><th>Cách đặt</th><th>Dùng khi</th></tr>
<tr><td><b>Cluster</b></td><td>Các instance gần nhau trong <b>một AZ</b></td><td>Cần độ trễ mạng thấp, thông lượng cao giữa các node: HPC</td></tr>
<tr><td><b>Partition</b></td><td>Chia nhóm theo rack riêng; tối đa <b>7 partition mỗi AZ</b></td><td>Hệ phân tán lớn (HDFS, HBase, Cassandra): hỏng một rack chỉ ảnh hưởng một partition</td></tr>
<tr><td><b>Spread</b></td><td>Mỗi instance trên phần cứng riêng; tối đa <b>7 instance đang chạy mỗi AZ</b></td><td>Vài instance quan trọng phải tách biệt nhau</td></tr></table>
<p><b>Enhanced networking (ENA)</b> cho tốc độ mạng tới 100 Gbps trên instance hỗ trợ, không tính thêm tiền. <b>Elastic Fabric Adapter (EFA)</b> là card mạng cho AI/ML và HPC, cho phép ứng dụng MPI bỏ qua kernel của OS (OS-bypass) để giao tiếp giữa các node với độ trễ cực thấp. Công thức HPC kinh điển: <b>cluster placement group + EFA + FSx for Lustre</b>.</p>

<h3>Định cỡ AWS Lambda</h3>
<ul>
<li><b>Memory</b>: 128 MB đến 10.240 MB. Lambda cấp <b>CPU tỉ lệ với memory</b>, nên function nặng CPU chạy chậm thì cách sửa là <b>tăng memory</b>. Chạy nhanh hơn có khi tổng chi phí còn giảm.</li>
<li><b>Thời gian chạy</b>: tài liệu hiện ghi tối đa <b>30 phút</b> cho một lần gọi (tăng từ 15 phút trước đây). Việc dài hơn thế → Fargate, AWS Batch hoặc chia nhỏ bằng Step Functions.</li>
<li><b>Lưu trữ tạm /tmp</b>: 512 MB đến 10.240 MB.</li>
<li><b>Concurrency</b>: mặc định 1.000 lần chạy đồng thời mỗi Region (xin tăng được). <i>Reserved concurrency</i> giữ phần và đồng thời đặt trần cho một function. <i>Provisioned concurrency</i> khởi tạo sẵn môi trường chạy để <b>giảm cold start</b> cho API cần độ trễ ổn định.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Lambda không phải lúc nào cũng "ít vận hành nhất và đúng". Job chạy nhiều giờ, cần GPU, hay cần giữ kết nối dài không hợp với Lambda. Và khi Lambda đổ hàng nghìn kết nối vào RDS, vấn đề nằm ở database: thêm <b>RDS Proxy</b> (bài 3-7), đừng tăng memory.</p>
</div>

<h3>Container: ECS, EKS và Fargate</h3>
<p><b>Amazon ECS</b> là dịch vụ điều phối container của AWS: đơn giản, tích hợp sâu với IAM, ALB, CloudWatch. <b>Amazon EKS</b> là Kubernetes được quản lý: chọn khi đội đã dùng Kubernetes, cần công cụ/chuẩn mã nguồn mở hoặc chạy đa cloud, on-premises.</p>
<p>Cả hai đều cần "nơi chạy" container: <b>EC2</b> (bạn quản lý node, tối ưu giá/GPU/tùy biến) hoặc <b>AWS Fargate</b> (serverless: không phải cấp phát, cấu hình hay scale cụm máy ảo). Đề viết "run containers without managing servers or clusters" → Fargate. Đề viết "migrate existing Kubernetes workloads with minimal changes" → EKS.</p>

<h3>AWS Batch: job hàng loạt</h3>
<p><b>AWS Batch</b> nhận job (đóng gói container) vào <b>job queue</b>, rồi tự cấp phát compute (EC2, Spot, Fargate) theo số lượng và yêu cầu của job, chạy xong thì thu lại. Dùng cho mô phỏng, render, xử lý gen, phân tích rủi ro cuối ngày: việc <b>chạy lâu, không tương tác, số lượng lớn</b>. Kết hợp Spot Instances để giảm chi phí vì job chạy lại được.</p>

<h3>Amazon EMR: cụm big data</h3>
<p><b>Amazon EMR</b> là nền tảng cụm được quản lý để chạy <b>Apache Hadoop, Apache Spark</b>, Hive, Presto… Chọn EMR khi đề nhắc tên các framework này, hoặc "migrate on-premises Hadoop cluster", "petabyte-scale processing với code Spark có sẵn".</p>
<ul>
<li><b>Primary node</b> điều phối cụm; <b>core node</b> chạy tác vụ và lưu HDFS; <b>task node</b> chỉ tính toán, <b>không lưu dữ liệu HDFS</b> → hợp nhất để chạy Spot.</li>
<li>Lưu dữ liệu trong S3 (EMRFS) thay vì HDFS để tắt cụm khi xong việc (transient cluster).</li>
<li><b>EMR Serverless</b>: chạy Spark/Hive không cần quản lý cụm.</li>
</ul>
<p>Phân biệt: <b>AWS Glue</b> là ETL serverless (ít vận hành hơn), <b>Athena</b> là truy vấn SQL ad-hoc trên S3, <b>EMR</b> là khi cần kiểm soát framework và cụm (bài 3-11).</p>

<h3>Compute tại biên và điện toán phân tán</h3>
<table><tr><th>Dịch vụ</th><th>Là gì</th><th>Từ khóa</th></tr>
<tr><td><b>CloudFront Functions</b></td><td>JavaScript nhẹ chạy tại edge location, chỉ ở sự kiện viewer, quy mô hàng triệu request/giây, dưới mili giây</td><td>Sửa header, redirect, chuẩn hóa cache key</td></tr>
<tr><td><b>Lambda@Edge</b></td><td>Node.js/Python, chạy ở cả sự kiện viewer và origin, gọi mạng tùy ý, truy cập body</td><td>Xác thực phức tạp, chỉnh nội dung, gọi dịch vụ ngoài tại edge</td></tr>
<tr><td><b>AWS Local Zones</b></td><td>Đặt compute, storage gần các trung tâm dân cư/công nghiệp lớn</td><td>Độ trễ rất thấp cho người dùng ở một thành phố cụ thể</td></tr>
<tr><td><b>AWS Wavelength</b></td><td>Compute/storage AWS đặt tại biên mạng của nhà mạng viễn thông</td><td>Ứng dụng di động cần độ trễ cực thấp qua mạng nhà mạng (5G)</td></tr>
<tr><td><b>AWS Outposts</b></td><td>Hạ tầng AWS đặt trong data center của bạn</td><td>Xử lý tại chỗ, lưu dữ liệu tại chỗ</td></tr></table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>API đặt bánh chạy container trên ECS với Fargate. Hàm tạo ảnh thumbnail là Lambda: ban đầu 512 MB mất 8 giây, Minh tăng lên 2.048 MB thì còn 2 giây và tiền gần như không đổi. Mỗi đêm, 20.000 job dự báo nhu cầu nguyên liệu cho từng tiệm chạy trên AWS Batch với Spot. Nhóm dữ liệu có sẵn code Spark nên chạy trên EMR, task node dùng Spot, dữ liệu để ở S3.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"tightly coupled HPC", "low-latency node-to-node" → <b>cluster placement group + EFA</b>.</li>
<li>"Lambda function is CPU-bound and slow" → <b>tăng memory</b>; "cold start latency" → <b>provisioned concurrency</b>.</li>
<li>"containers", "no servers to manage" → <b>Fargate</b>; "Kubernetes" → <b>EKS</b>.</li>
<li>"batch jobs", "queue", "long-running, non-interactive" → <b>AWS Batch</b>.</li>
<li>"Hadoop", "Spark", "Hive" → <b>Amazon EMR</b>.</li>
<li>"single-digit millisecond latency for users in a specific metro" → <b>Local Zones</b>; "mobile carrier network" → <b>Wavelength</b>.</li>
</ul></div>
`,
    summary: [
      "Chọn họ instance theo tài nguyên bị nghẽn: C cho CPU, R/X cho RAM, I/D cho đĩa cục bộ, P/G cho GPU, T cho tải thấp có lúc tăng vọt.",
      "Cluster placement group (một AZ) cho độ trễ mạng thấp; partition (tối đa 7 partition mỗi AZ) cho hệ phân tán; spread (tối đa 7 instance mỗi AZ) cho vài instance quan trọng. EFA cho HPC/MPI.",
      "Lambda: memory 128–10.240 MB và CPU tăng theo memory; tối đa 30 phút mỗi lần gọi; provisioned concurrency giảm cold start.",
      "ECS là điều phối container của AWS, EKS là Kubernetes được quản lý; Fargate chạy container không cần quản lý server.",
      "AWS Batch chạy job hàng loạt qua job queue và tự cấp phát compute; EMR chạy Hadoop/Spark, task node không lưu HDFS nên hợp với Spot.",
      "Edge: CloudFront Functions cho xử lý nhẹ, Lambda@Edge cho logic phức tạp; Local Zones, Wavelength, Outposts đưa compute tới gần người dùng."
    ],
    terms: [
      ["compute optimized", "instance tối ưu CPU"],
      ["memory optimized", "instance tối ưu RAM"],
      ["burstable performance", "hiệu năng tăng vọt theo CPU credit (họ T)"],
      ["cluster placement group", "nhóm instance đặt sát nhau trong một AZ"],
      ["Elastic Fabric Adapter (EFA)", "card mạng cho HPC/ML, OS-bypass"],
      ["provisioned concurrency", "môi trường Lambda khởi tạo sẵn, giảm cold start"],
      ["cold start", "độ trễ khởi tạo môi trường chạy lần đầu"],
      ["container orchestration", "điều phối container (ECS, EKS)"],
      ["job queue", "hàng đợi job của AWS Batch"],
      ["task node", "node EMR chỉ tính toán, không lưu HDFS"],
      ["tightly coupled workload", "workload các node phải trao đổi liên tục (HPC)"]
    ]
  },
// ───────────────────────── 3-6 ─────────────────────────
  {
    id: "3-6",
    module: 3,
    title: "Co giãn và tách rời: Auto Scaling, hàng đợi, publish/subscribe",
    mins: 22,
    goals: [
      "Chọn đúng loại scaling policy: target tracking, step, scheduled, predictive",
      "Chọn metric và điều kiện để scale, kể cả scale theo độ dài hàng đợi",
      "Dùng hàng đợi (SQS) và publish/subscribe (SNS) để các thành phần co giãn độc lập",
      "Phân biệt Amazon EC2 Auto Scaling, AWS Auto Scaling và Application Auto Scaling",
      "Rút ngắn thời gian scale-out bằng warm pool, AMI dựng sẵn và scaling theo lịch"
    ],
    html: `
<h3>Scale lên hay scale ra?</h3>
<p><b>Vertical scaling</b> (scale up) là đổi sang instance lớn hơn: đơn giản nhưng có trần và thường cần downtime. <b>Horizontal scaling</b> (scale out) là thêm instance: gần như không có trần, chịu lỗi tốt hơn, nhưng ứng dụng phải <b>stateless</b> (không giữ trạng thái trên từng máy). Session nên để ở ElastiCache hoặc DynamoDB, file dùng chung để ở S3/EFS.</p>
<p><b>Elasticity</b> (tính co giãn) là scale ra khi tải tăng <i>và</i> thu lại khi tải giảm, tự động. Đây là điều đề thi muốn khi viết "elastic compute".</p>

<h3>Amazon EC2 Auto Scaling: các loại policy</h3>
<table><tr><th>Policy</th><th>Cách hoạt động</th><th>Dùng khi</th></tr>
<tr><td><b>Target tracking</b></td><td>Giữ một metric quanh giá trị mục tiêu (ví dụ CPU trung bình 50%), tự tạo CloudWatch alarm. Giống máy điều nhiệt</td><td>Mặc định nên chọn; AWS khuyên dùng</td></tr>
<tr><td><b>Step scaling</b></td><td>Thêm/bớt theo bậc tùy mức vượt ngưỡng của alarm bạn tạo</td><td>Cần phản ứng khác nhau theo mức độ (vượt ít thêm 1, vượt nhiều thêm 5)</td></tr>
<tr><td><b>Simple scaling</b></td><td>Một điều chỉnh rồi chờ cooldown (mặc định 300 giây)</td><td>Kiểu cũ, ít dùng</td></tr>
<tr><td><b>Scheduled scaling</b></td><td>Đặt min/max/desired vào thời điểm định trước (cron)</td><td>Biết trước giờ cao điểm: 8 giờ sáng thứ Hai, ngày sale</td></tr>
<tr><td><b>Predictive scaling</b></td><td>Phân tích lịch sử tải để tìm chu kỳ ngày/tuần, dự báo và tăng capacity <i>trước</i> khi tải đến</td><td>Tải lặp theo chu kỳ, ứng dụng khởi động lâu</td></tr></table>
<p>Có thể kết hợp: scheduled hoặc predictive lo phần đoán trước, target tracking lo phần bất ngờ.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Target tracking là máy lạnh đặt 25 độ: nóng thì chạy mạnh, mát thì giảm. Scheduled là hẹn giờ bật máy lạnh trước khi khách tới. Predictive là máy lạnh tự học "chiều nào 2 giờ cũng đông khách" và bật sẵn.</p>
</div>

<h3>Chọn metric để scale</h3>
<ul>
<li><b>CPU trung bình</b> (ASGAverageCPUUtilization): hợp với workload nặng CPU.</li>
<li><b>ALBRequestCountPerTarget</b>: số request mỗi target, hợp với web tier khi CPU không phản ánh đúng tải.</li>
<li><b>Network in/out</b>: workload truyền dữ liệu.</li>
<li><b>Custom metric</b>: số kết nối, độ dài hàng đợi, bộ nhớ (cần CloudWatch agent vì memory không phải metric mặc định của EC2).</li>
</ul>
<p>Nguyên tắc: metric phải <b>thay đổi tỉ lệ với số instance</b>. Thêm instance thì CPU trung bình giảm: tốt. Còn "tổng số request tới ALB" không đổi khi thêm instance: không dùng trực tiếp cho target tracking.</p>

<h3>Scale theo hàng đợi: backlog per instance</h3>
<p>Với worker đọc từ SQS, CPU không nói lên lượng việc đang chờ. AWS hướng dẫn dùng target tracking với metric <b>backlog per instance</b> = số message trong queue (ApproximateNumberOfMessages) chia cho số instance đang chạy. Chỉ nhìn tổng số message là chưa đủ vì nó không tính đến số instance đang xử lý. Giá trị mục tiêu = độ trễ chấp nhận được chia cho thời gian xử lý trung bình một message.</p>
<div class="flow"><span>Producer</span><span>SQS queue</span><span>CloudWatch: backlog per instance</span><span>Auto Scaling group worker</span></div>

<h3>Decoupling: để mỗi tầng tự co giãn</h3>
<p>Khi web tier gọi thẳng tầng xử lý (đồng bộ), tầng xử lý chậm là cả hệ thống chậm, và hai tầng phải scale cùng nhau. Đặt <b>hàng đợi</b> ở giữa:</p>
<ul>
<li>Web tier ghi message rồi trả lời ngay cho người dùng.</li>
<li>Queue <b>đệm</b> lưu lượng tăng vọt, không mất yêu cầu.</li>
<li>Worker scale theo độ dài queue, độc lập với web tier; có thể dùng Spot.</li>
</ul>
<table><tr><th>Mô hình</th><th>Dịch vụ</th><th>Đặc điểm</th></tr>
<tr><td><b>Queue</b> (một message, một consumer xử lý)</td><td>Amazon SQS</td><td>Consumer kéo (pull); standard: thông lượng gần như không giới hạn, at-least-once; FIFO: đúng thứ tự, exactly-once processing</td></tr>
<tr><td><b>Publish/subscribe</b> (một message, nhiều subscriber)</td><td>Amazon SNS</td><td>Đẩy (push) tới SQS, Lambda, HTTP, email…</td></tr>
<tr><td><b>Fan-out</b></td><td>SNS topic → nhiều SQS queue</td><td>Mỗi hệ thống con có queue riêng, xử lý song song, độc lập</td></tr>
<tr><td><b>Event bus</b></td><td>Amazon EventBridge</td><td>Định tuyến sự kiện theo rule, tích hợp SaaS</td></tr>
<tr><td><b>Stream</b></td><td>Amazon Kinesis Data Streams</td><td>Nhiều consumer đọc lại được, giữ thứ tự theo shard (bài 3-11)</td></tr></table>
<p>SQS FIFO không batching hỗ trợ tới 300 lời gọi API mỗi giây cho mỗi API (có batching và high throughput mode thì cao hơn nhiều). Kích thước message SQS tối đa hiện là 1 MiB. Chi tiết về SQS/SNS nằm ở Domain 2; ở đây ta quan tâm góc nhìn <b>hiệu năng và co giãn</b>.</p>

<h3>Scale nhanh hơn</h3>
<ul>
<li><b>AMI dựng sẵn</b> (golden AMI) thay vì cài đặt lâu trong user data.</li>
<li><b>Warm pool</b>: nhóm instance đã khởi tạo sẵn (stopped, running hoặc hibernated) nằm cạnh Auto Scaling group; khi cần scale-out, group lấy từ warm pool thay vì khởi động từ đầu.</li>
<li><b>Scheduled/predictive scaling</b> để có capacity trước giờ cao điểm.</li>
<li><b>Instance warmup</b> và health check grace period đặt đúng để instance mới không bị tính metric hoặc bị đánh "unhealthy" khi chưa sẵn sàng.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Ứng dụng mất 10 phút khởi động, tải tăng đột ngột lúc 9 giờ mỗi sáng": target tracking đơn thuần sẽ luôn chậm chân. Đáp án đúng là scheduled scaling (biết giờ), predictive scaling (chu kỳ lặp) hoặc warm pool, không phải "hạ ngưỡng CPU xuống 20%".</p>
</div>

<h3>AWS Auto Scaling và Application Auto Scaling</h3>
<p><b>Amazon EC2 Auto Scaling</b> chỉ lo Auto Scaling group của EC2. Các dịch vụ khác tự co giãn qua <b>Application Auto Scaling</b>: số task của ECS service, capacity của DynamoDB, số Aurora Replica, provisioned concurrency của Lambda…</p>
<p><b>AWS Auto Scaling</b> (scaling plans) là nơi cấu hình scaling tập trung cho nhiều tài nguyên của một ứng dụng: EC2 Auto Scaling group, ECS service, Spot Fleet, bảng và index DynamoDB, Aurora Replica. Đề hỏi "một nơi để quản lý scaling cho nhiều loại tài nguyên" → AWS Auto Scaling.</p>

<h3>Scale tầng serverless và container</h3>
<p>Lambda tự scale theo số request trong giới hạn concurrency; SQS → Lambda (event source mapping) là mẫu worker serverless không cần quản lý scaling. ECS service scale số task bằng target tracking (CPU, memory, ALBRequestCountPerTarget); với Fargate bạn không phải scale cụm máy bên dưới.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Ngày 20/10, đơn đặt bánh tăng gấp 15 lần. Trước đây web tier gọi thẳng dịch vụ in hóa đơn nên cả trang treo. Minh đổi lại: đơn hàng được publish lên một SNS topic, fan-out sang ba SQS queue (hóa đơn, bếp, giao hàng). Mỗi nhóm worker scale theo backlog per instance của queue riêng. Web tier dùng target tracking theo ALBRequestCountPerTarget, cộng scheduled scaling tăng sẵn từ 6 giờ sáng các ngày lễ.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"keep average CPU at 50%" → <b>target tracking</b>.</li>
<li>"known traffic spike every Monday 8 AM" → <b>scheduled scaling</b>; "recurring daily pattern, long boot time" → <b>predictive scaling</b>.</li>
<li>"workers process messages from SQS; scale based on demand" → scale theo <b>độ dài queue / backlog per instance</b>.</li>
<li>"components scale independently", "absorb spikes", "loosely coupled" → <b>SQS</b> ở giữa.</li>
<li>"one event, multiple independent consumers" → <b>SNS fan-out tới SQS</b>.</li>
<li>"reduce scale-out latency for slow-booting instances" → <b>warm pool</b>.</li>
</ul></div>
`,
    summary: [
      "Scale out cần ứng dụng stateless; để session ở ElastiCache/DynamoDB.",
      "Target tracking là lựa chọn mặc định; step khi cần phản ứng theo bậc; scheduled khi biết giờ; predictive khi tải lặp theo chu kỳ.",
      "Metric scale phải thay đổi tỉ lệ với số instance: CPU trung bình, ALBRequestCountPerTarget, backlog per instance cho worker SQS.",
      "Đặt SQS giữa các tầng để đệm tải và cho từng tầng scale độc lập; SNS fan-out tới nhiều SQS queue khi nhiều hệ thống cùng nhận một sự kiện.",
      "Warm pool, golden AMI và scaling theo lịch rút ngắn thời gian scale-out; cooldown mặc định của simple scaling là 300 giây.",
      "AWS Auto Scaling (scaling plans) quản lý scaling cho EC2 Auto Scaling group, ECS, Spot Fleet, DynamoDB, Aurora Replica ở một nơi."
    ],
    terms: [
      ["horizontal scaling", "scale ra: thêm instance"],
      ["vertical scaling", "scale lên: đổi instance lớn hơn"],
      ["target tracking scaling", "giữ metric quanh giá trị mục tiêu"],
      ["step scaling", "scale theo bậc dựa trên mức vượt ngưỡng"],
      ["scheduled scaling", "scale theo lịch định trước"],
      ["predictive scaling", "dự báo tải từ lịch sử và scale trước"],
      ["backlog per instance", "số message chờ chia cho số instance"],
      ["warm pool", "nhóm instance khởi tạo sẵn chờ scale-out"],
      ["decoupling", "tách rời các thành phần bằng hàng đợi/sự kiện"],
      ["publish/subscribe", "mô hình phát – đăng ký (SNS)"],
      ["fan-out", "một message phát tới nhiều đích"]
    ]
  },
// ───────────────────────── 3-7 ─────────────────────────
  {
    id: "3-7",
    module: 3,
    title: "Database quan hệ hiệu năng cao: Amazon RDS, Amazon Aurora, read replica, RDS Proxy",
    mins: 25,
    goals: [
      "Phân biệt Multi-AZ (sẵn sàng) với read replica (mở rộng đọc) và cấu hình replica theo yêu cầu",
      "Lập kế hoạch dung lượng cho RDS: instance class, loại storage, Provisioned IOPS",
      "Chọn giữa RDS, Aurora, Aurora Serverless và Aurora Global Database",
      "Giải quyết bài toán quá nhiều kết nối bằng RDS Proxy",
      "Chọn engine và công cụ cho di chuyển đồng nhất (homogeneous) và không đồng nhất (heterogeneous)"
    ],
    html: `
<h3>Bắt đầu từ access pattern</h3>
<p>Câu hỏi đầu tiên khi thiết kế database: workload <b>read-intensive</b> (đọc nhiều) hay <b>write-intensive</b> (ghi nhiều)?</p>
<table><tr><th>Triệu chứng</th><th>Hướng xử lý</th></tr>
<tr><td>Đọc nhiều, truy vấn báo cáo làm chậm giao dịch</td><td>Read replica; cache (bài 3-8)</td></tr>
<tr><td>Cùng một truy vấn lặp đi lặp lại</td><td>Cache bằng ElastiCache</td></tr>
<tr><td>Ghi nhiều, nghẽn I/O</td><td>Instance class lớn hơn, storage io2 Block Express/gp3 nhiều IOPS hơn; hoặc Aurora; hoặc chuyển sang DynamoDB nếu mô hình dữ liệu cho phép</td></tr>
<tr><td>Quá nhiều kết nối ngắn (Lambda)</td><td>RDS Proxy</td></tr>
<tr><td>Tải thất thường, có lúc gần như không dùng</td><td>Aurora Serverless v2</td></tr></table>
<p>Lưu ý: read replica <b>không giúp gì cho ghi</b>. Database quan hệ mở rộng ghi chủ yếu bằng scale up.</p>

<h3>Amazon RDS: engine và lập kế hoạch dung lượng</h3>
<p>Amazon RDS hỗ trợ sáu engine: <b>IBM Db2, MariaDB, Microsoft SQL Server, MySQL, Oracle Database, PostgreSQL</b>. AWS lo vá lỗi, backup, failover; bạn chọn:</p>
<ul>
<li><b>DB instance class</b>: họ general purpose (M), memory optimized (R, X) cho database cần nhiều RAM, burstable (T) cho dev/test.</li>
<li><b>Storage</b>: General Purpose SSD (<b>gp3</b>, nền 3.000 IOPS và 125 MiB/s; gp2 là thế hệ trước) hoặc Provisioned IOPS SSD (<b>io2 Block Express</b>, tới 256.000 IOPS; io1 là thế hệ trước). Magnetic đã bị loại bỏ, không còn cho instance mới.</li>
<li><b>Storage autoscaling</b>: RDS tự tăng dung lượng khi dung lượng trống còn từ 10% trở xuống, không downtime. Dùng khi không đoán được mức tăng dữ liệu.</li>
</ul>
<p>Đề viết "I/O-intensive OLTP, consistent low latency" → Provisioned IOPS. Đề viết "cost-effective, moderate" → gp3.</p>

<h3>Multi-AZ khác read replica thế nào</h3>
<table><tr><th></th><th>Multi-AZ DB instance</th><th>Read replica</th><th>Multi-AZ DB cluster</th></tr>
<tr><td>Mục đích</td><td>High availability</td><td>Mở rộng đọc, DR liên Region</td><td>Cả hai</td></tr>
<tr><td>Nhân bản</td><td>Đồng bộ sang một standby</td><td><b>Bất đồng bộ</b></td><td>Bán đồng bộ sang hai reader</td></tr>
<tr><td>Đọc được từ bản sao?</td><td><b>Không</b>: standby không phục vụ đọc</td><td>Có</td><td>Có (2 reader ở 2 AZ khác)</td></tr>
<tr><td>Failover tự động</td><td>Có</td><td>Không (phải promote thủ công)</td><td>Có</td></tr></table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Bật Multi-AZ để giảm tải đọc" là sai với Multi-AZ DB instance vì standby không đọc được. Muốn giảm tải đọc: read replica (hoặc Multi-AZ DB cluster, hoặc Aurora). Ngược lại, read replica không phải giải pháp HA tự động.</p>
</div>

<h3>Cấu hình read replica</h3>
<ul>
<li>Nhân bản <b>bất đồng bộ</b> nên có <b>replica lag</b>: ứng dụng đọc từ replica phải chấp nhận dữ liệu chậm vài giây (eventual consistency). Giao dịch cần đọc ngay sau ghi thì đọc ở primary.</li>
<li>Hạn mức hiện tại: <b>15 read replica cho mỗi primary</b>.</li>
<li>Mỗi replica có endpoint riêng; ứng dụng phải tự chia tải đọc (hoặc dùng Route 53 weighted records, RDS Proxy reader endpoint). RDS không tự động thêm bớt replica.</li>
<li><b>Cross-Region read replica</b>: đưa dữ liệu đọc tới gần người dùng ở Region khác và làm phương án DR.</li>
<li>Replica có thể được <b>promote</b> thành database độc lập.</li>
<li>Trỏ công cụ báo cáo/BI vào replica để không ảnh hưởng giao dịch trên primary.</li>
</ul>

<h3>Amazon Aurora: khác RDS ở tầng lưu trữ</h3>
<p><b>Amazon Aurora</b> tương thích <b>MySQL và PostgreSQL</b> nhưng dùng tầng lưu trữ phân tán riêng: <b>sáu bản sao dữ liệu trên ba AZ</b>, volume tự tăng (tới 256 TiB với các phiên bản engine gần đây). AWS công bố thông lượng tới 6 lần MySQL và PostgreSQL gốc trên phần cứng tương đương.</p>
<ul>
<li>Tới <b>15 Aurora Replica</b> dùng <b>chung</b> volume với primary nên lag thường dưới 100 mili giây, và replica cũng là đích failover.</li>
<li><b>Cluster endpoint</b> (writer) cho ghi; <b>reader endpoint</b> tự cân bằng kết nối giữa các replica; <b>custom endpoint</b> gom một nhóm instance (ví dụ replica lớn dành cho báo cáo).</li>
<li><b>Aurora Auto Scaling</b> tự thêm bớt Aurora Replica theo tải.</li>
<li><b>Parallel query</b> (Aurora MySQL) tăng tốc truy vấn phân tích trên dữ liệu giao dịch.</li>
</ul>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>RDS read replica giống photo sổ sách gửi sang chi nhánh: có độ trễ, mỗi chi nhánh giữ một bản riêng. Aurora Replica giống nhiều nhân viên cùng đọc <i>một</i> cuốn sổ đặt giữa phòng: gần như không trễ, và ai cũng có thể lên thay người ghi sổ.</p>
</div>

<h3>Aurora Serverless v2 và Aurora Global Database</h3>
<p><b>Amazon Aurora Serverless (v2)</b> tự tăng giảm capacity theo tải, đo bằng <b>ACU</b> (Aurora capacity unit, mỗi ACU khoảng 2 GiB RAM kèm CPU và mạng tương ứng). Tài liệu hiện ghi dải capacity từ <b>0 đến 384 ACU</b> tùy phiên bản; phiên bản mới có thể tự tạm dừng về 0 ACU khi không có kết nối. Dùng cho tải <b>thất thường, khó đoán, dev/test, ứng dụng mới</b>, hoặc multi-tenant.</p>
<p><b>Aurora Global Database</b>: một primary cluster ở một Region và tới <b>10 secondary cluster</b> ở Region khác, nhân bản ở tầng lưu trữ với độ trễ thường dưới một giây. Người dùng toàn cầu đọc tại Region gần mình; khi Region chính gặp sự cố có thể chuyển một secondary lên làm primary. Đây là đáp án cho "low-latency global reads" và "cross-Region DR với RPO/RTO thấp" của database quan hệ.</p>

<h3>RDS Proxy: gom kết nối</h3>
<p>Mỗi kết nối tới database tốn RAM và CPU. Ứng dụng serverless (hàng nghìn Lambda chạy đồng thời) hoặc ứng dụng mở/đóng kết nối liên tục dễ làm database cạn kết nối ("too many connections"). <b>Amazon RDS Proxy</b> đứng giữa, <b>pool và chia sẻ kết nối</b>, nên ứng dụng scale được mà database không quá tải. Proxy cũng giữ kết nối của ứng dụng khi failover, giảm thời gian failover tới 66% với Multi-AZ, và hỗ trợ xác thực IAM, lấy mật khẩu từ Secrets Manager. Hỗ trợ Aurora, RDS for MySQL, MariaDB, PostgreSQL, SQL Server.</p>

<h3>Chọn engine và di chuyển database</h3>
<table><tr><th>Tình huống</th><th>Chọn</th></tr>
<tr><td>Ứng dụng đang dùng MySQL/PostgreSQL, muốn hiệu năng và HA cao hơn, ít đổi code</td><td>Aurora (tương thích)</td></tr>
<tr><td>Ứng dụng thương mại yêu cầu Oracle hoặc SQL Server</td><td>RDS for Oracle / SQL Server (giữ engine)</td></tr>
<tr><td>Muốn bỏ chi phí license thương mại</td><td>Chuyển sang Aurora PostgreSQL/MySQL (heterogeneous)</td></tr>
<tr><td>Cần quyền truy cập OS hoặc tính năng RDS không hỗ trợ</td><td>Database tự quản lý trên EC2 (hoặc RDS Custom)</td></tr></table>
<p><b>Homogeneous migration</b> (cùng engine, ví dụ MySQL → RDS for MySQL): dùng công cụ gốc của engine hoặc <b>AWS DMS</b>. <b>Heterogeneous migration</b> (khác engine, ví dụ Oracle → Aurora PostgreSQL): cần <b>chuyển đổi schema</b> trước bằng <b>AWS Schema Conversion Tool (AWS SCT)</b> hoặc DMS Schema Conversion, rồi dùng <b>AWS DMS</b> chuyển dữ liệu. DMS nhân bản liên tục các thay đổi (ongoing replication) nên có thể chuyển với downtime rất ngắn.</p>
<div class="flow"><span>Oracle on-premises</span><span>AWS SCT: đổi schema</span><span>AWS DMS: full load + nhân bản thay đổi</span><span>Aurora PostgreSQL</span></div>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Database đơn hàng của BánhNgon chạy RDS for MySQL. Báo cáo doanh thu cuối ngày làm trang đặt hàng chậm. Bước một, Minh tạo read replica và trỏ công cụ BI vào đó. Khi quy mô tăng, cậu chuyển sang Aurora MySQL: ứng dụng ghi qua cluster endpoint, đọc qua reader endpoint, Aurora Auto Scaling thêm replica vào dịp lễ. Các Lambda xử lý thanh toán kết nối qua RDS Proxy. Khi mở thị trường Nhật, Aurora Global Database cho khách Tokyo đọc tại chỗ.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"offload read traffic / reporting queries" → <b>read replica</b> (Aurora: reader endpoint).</li>
<li>"standby", "automatic failover", "high availability" → <b>Multi-AZ</b>.</li>
<li>"too many connections", "Lambda functions connect to RDS" → <b>RDS Proxy</b>.</li>
<li>"unpredictable / intermittent workload", "scale capacity automatically" → <b>Aurora Serverless v2</b>.</li>
<li>"global users, low-latency reads, relational, cross-Region DR" → <b>Aurora Global Database</b>.</li>
<li>"Oracle to PostgreSQL" → <b>AWS SCT + AWS DMS</b>; cùng engine → <b>DMS</b> là đủ.</li>
</ul></div>
`,
    summary: [
      "Multi-AZ DB instance để sẵn sàng cao, standby không đọc được; read replica để mở rộng đọc, nhân bản bất đồng bộ nên có lag.",
      "RDS: tới 15 read replica mỗi primary, có cross-Region, promote được; ứng dụng tự chia tải đọc.",
      "Aurora: sáu bản sao trên ba AZ, tới 15 replica chung storage với lag thường dưới 100 ms, reader endpoint tự cân bằng kết nối.",
      "Aurora Serverless v2 tự co giãn theo ACU cho tải thất thường; Aurora Global Database có tới 10 secondary cluster, lag thường dưới một giây.",
      "RDS Proxy pool kết nối cho Lambda và ứng dụng nhiều kết nối ngắn, đồng thời giảm thời gian failover.",
      "Storage RDS: gp3 cho đa dụng, io2 Block Express khi cần IOPS cao ổn định; bật storage autoscaling khi khó đoán dung lượng.",
      "Di chuyển khác engine cần AWS SCT (đổi schema) + AWS DMS (chuyển dữ liệu, nhân bản thay đổi)."
    ],
    terms: [
      ["read replica", "bản sao chỉ đọc, nhân bản bất đồng bộ"],
      ["replica lag", "độ trễ dữ liệu của bản sao"],
      ["read-intensive", "workload đọc nhiều"],
      ["write-intensive", "workload ghi nhiều"],
      ["reader endpoint", "endpoint Aurora cân bằng kết nối đọc"],
      ["connection pooling", "gom và dùng chung kết nối database"],
      ["Aurora capacity unit (ACU)", "đơn vị capacity của Aurora Serverless"],
      ["Provisioned IOPS", "IOPS cấp phát cố định cho storage"],
      ["homogeneous migration", "di chuyển cùng engine"],
      ["heterogeneous migration", "di chuyển khác engine, cần đổi schema"],
      ["storage autoscaling", "RDS tự tăng dung lượng lưu trữ"]
    ]
  },
// ───────────────────────── 3-8 ─────────────────────────
  {
    id: "3-8",
    module: 3,
    title: "NoSQL, caching và database chuyên dụng: DynamoDB, ElastiCache và các lựa chọn khác",
    mins: 25,
    goals: [
      "Chọn giữa database quan hệ và phi quan hệ theo mô hình dữ liệu và access pattern",
      "Lập kế hoạch capacity cho DynamoDB: RCU/WCU, on-demand, partition key, index",
      "Tích hợp cache đúng chiến lược: lazy loading, write-through, TTL; DAX và ElastiCache",
      "Nhận diện database chuyên dụng: DocumentDB, Keyspaces, Neptune, Redshift, OpenSearch"
    ],
    html: `
<h3>Quan hệ hay phi quan hệ?</h3>
<table><tr><th></th><th>Relational (RDS, Aurora)</th><th>Non-relational (DynamoDB…)</th></tr>
<tr><td>Mô hình</td><td>Bảng có schema cố định, JOIN, giao dịch phức tạp</td><td>Key-value, document, graph, wide-column; schema linh hoạt</td></tr>
<tr><td>Mở rộng</td><td>Chủ yếu scale up; đọc scale out bằng replica</td><td>Scale out ngang gần như vô hạn</td></tr>
<tr><td>Hợp với</td><td>Truy vấn ad-hoc, quan hệ phức tạp, ERP, tài chính</td><td>Access pattern biết trước, lưu lượng rất lớn, độ trễ thấp ổn định</td></tr></table>
<p>Đề thi cho tín hiệu: "complex joins", "existing SQL application" → quan hệ. "key-value", "millions of requests per second", "single-digit millisecond", "serverless", "schema changes frequently" → DynamoDB.</p>

<h3>Amazon DynamoDB: capacity</h3>
<p>DynamoDB là NoSQL serverless, độ trễ <b>một chữ số mili giây</b> ở mọi quy mô. Item tối đa <b>400 KB</b> (dữ liệu lớn hơn: để ở S3, lưu con trỏ trong DynamoDB).</p>
<table><tr><th>Capacity mode</th><th>Cách tính</th><th>Dùng khi</th></tr>
<tr><td><b>On-demand</b></td><td>Trả theo từng request, không lập kế hoạch capacity</td><td>Tải mới, thất thường, khó đoán; không muốn quản lý</td></tr>
<tr><td><b>Provisioned</b> (+ auto scaling)</td><td>Đặt RCU/WCU; rẻ hơn khi tải ổn định, đoán được</td><td>Tải đều hoặc tăng giảm từ từ</td></tr></table>
<ul>
<li><b>1 RCU</b> = 1 lần đọc strongly consistent mỗi giây (hoặc 2 lần đọc eventually consistent) cho item tới <b>4 KB</b>.</li>
<li><b>1 WCU</b> = 1 lần ghi mỗi giây cho item tới <b>1 KB</b>.</li>
</ul>
<p>Ví dụ: đọc strongly consistent 100 item/giây, mỗi item 8 KB → 100 × (8 ÷ 4) = 200 RCU; nếu chấp nhận eventually consistent thì chỉ cần 100 RCU.</p>

<h3>DynamoDB: partition key và index</h3>
<p>DynamoDB chia dữ liệu theo <b>partition key</b>. Key có <b>nhiều giá trị khác nhau, truy cập đều</b> (mã người dùng, mã đơn hàng) thì tải rải đều. Key ít giá trị (trạng thái, ngày) tạo <b>hot partition</b>: bị throttle dù tổng capacity còn thừa.</p>
<ul>
<li><b>Global secondary index (GSI)</b>: partition key và sort key khác bảng gốc; tạo bất kỳ lúc nào; mặc định tới 20 GSI mỗi bảng. Dùng để truy vấn theo thuộc tính khác thay vì Scan.</li>
<li><b>Local secondary index (LSI)</b>: cùng partition key, khác sort key; <b>chỉ tạo được lúc tạo bảng</b>; tối đa 5.</li>
<li><b>Query</b> (theo key) nhanh và rẻ; <b>Scan</b> đọc cả bảng: chậm, tốn capacity. Thấy "Scan" trong đề hiệu năng thì đáp án thường là thêm GSI.</li>
</ul>
<p>Tính năng liên quan: <b>TTL</b> tự xóa item hết hạn (session, log); <b>DynamoDB Streams</b> ghi lại thay đổi trong 24 giờ để kích hoạt Lambda; <b>global tables</b> nhân bản <b>multi-Region, multi-active</b> (ghi được ở mọi Region) cho người dùng toàn cầu.</p>

<h3>Vì sao cần cache</h3>
<p>Cache giữ kết quả hay dùng trong RAM để trả lời trong vài mili giây hoặc micro giây, đồng thời <b>giảm tải đọc</b> cho database. Hợp nhất khi dữ liệu đọc nhiều, ít thay đổi, và tính toán tốn kém (truy vấn tổng hợp, bảng xếp hạng, trang sản phẩm).</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Cache giống tờ giấy nhớ dán trên quầy: câu khách hỏi mãi ("hôm nay có bánh gì?") thì ghi sẵn ra, khỏi chạy vào bếp hỏi mỗi lần. Vấn đề duy nhất: khi thực đơn đổi, phải nhớ sửa tờ giấy.</p>
</div>

<h3>Chiến lược cache</h3>
<table><tr><th>Chiến lược</th><th>Cách làm</th><th>Ưu</th><th>Nhược</th></tr>
<tr><td><b>Lazy loading</b> (cache-aside)</td><td>Đọc cache trước; miss thì đọc database rồi ghi vào cache</td><td>Chỉ cache dữ liệu thật sự được hỏi; cache hỏng vẫn chạy</td><td>Lần miss chậm; dữ liệu có thể cũ (stale)</td></tr>
<tr><td><b>Write-through</b></td><td>Mỗi lần ghi database thì ghi luôn cache</td><td>Cache luôn mới</td><td>Ghi chậm hơn; cache cả dữ liệu không ai đọc; node mới thiếu dữ liệu</td></tr>
<tr><td><b>TTL</b></td><td>Đặt thời gian hết hạn cho key</td><td>Giới hạn độ cũ, dọn dữ liệu thừa</td><td>Phải chọn TTL hợp lý</td></tr></table>
<p>Thực tế thường kết hợp cả ba: lazy loading + write-through cho dữ liệu quan trọng + TTL làm lưới an toàn.</p>

<h3>Amazon ElastiCache và DAX</h3>
<p><b>Amazon ElastiCache</b> hỗ trợ engine <b>Valkey, Memcached và Redis OSS</b>, có cả lựa chọn serverless lẫn cụm node tự thiết kế.</p>
<table><tr><th></th><th>Valkey / Redis OSS</th><th>Memcached</th></tr>
<tr><td>Kiểu dữ liệu</td><td>Phong phú: list, set, sorted set, hash…</td><td>Key-value đơn giản</td></tr>
<tr><td>Nhân bản, failover (Multi-AZ)</td><td>Có</td><td>Không</td></tr>
<tr><td>Backup/restore, pub/sub</td><td>Có</td><td>Không có pub/sub; không nhân bản</td></tr>
<tr><td>Đa luồng</td><td>—</td><td>Có: tận dụng node nhiều core</td></tr>
<tr><td>Dùng khi</td><td>Session store bền, leaderboard (sorted set), hàng đợi, cần HA</td><td>Cache đơn giản nhất, scale ngang bằng thêm node</td></tr></table>
<p><b>Global Datastore</b> (Valkey/Redis OSS) nhân bản cache sang cụm chỉ đọc ở Region khác.</p>
<p><b>DynamoDB Accelerator (DAX)</b> là cache in-memory <b>tương thích API DynamoDB</b>: gần như không sửa code, đưa độ trễ đọc từ mili giây xuống <b>micro giây</b>. DAX phục vụ đọc eventually consistent; ứng dụng cần strongly consistent read thì không hợp.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>DAX chỉ dành cho DynamoDB. Cache cho RDS/Aurora là ElastiCache (phải sửa code ứng dụng). Và nếu đề cần "microsecond latency for DynamoDB reads with minimal code changes" thì là DAX, không phải ElastiCache.</p>
</div>

<h3>Database chuyên dụng (purpose-built)</h3>
<table><tr><th>Nhu cầu</th><th>Dịch vụ</th><th>Từ khóa</th></tr>
<tr><td>Document JSON, tương thích MongoDB</td><td><b>Amazon DocumentDB</b></td><td>"MongoDB workloads", giữ nguyên driver và code</td></tr>
<tr><td>Wide-column, tương thích Apache Cassandra</td><td><b>Amazon Keyspaces</b></td><td>"Cassandra", "CQL", serverless</td></tr>
<tr><td>Graph: quan hệ nhiều tầng</td><td><b>Amazon Neptune</b></td><td>Mạng xã hội, gợi ý, phát hiện gian lận; Gremlin, openCypher, SPARQL</td></tr>
<tr><td>Data warehouse, phân tích OLAP</td><td><b>Amazon Redshift</b></td><td>Petabyte, truy vấn tổng hợp phức tạp, BI</td></tr>
<tr><td>Tìm kiếm toàn văn, phân tích log</td><td><b>Amazon OpenSearch Service</b></td><td>Full-text search, log analytics, dashboard</td></tr>
<tr><td>Key-value/phiên làm việc trong RAM</td><td><b>ElastiCache</b></td><td>Sub-millisecond, session store</td></tr></table>
<p><b>Amazon Redshift</b> là data warehouse được quản lý, quy mô petabyte. Điểm cần nhớ cho hiệu năng: <b>Redshift Spectrum</b> truy vấn file trong S3 mà không cần nạp vào bảng; <b>Concurrency Scaling</b> tự thêm capacity khi nhiều truy vấn đồng thời; <b>Redshift Serverless</b> không cần cấu hình cụm. Đừng dùng Redshift làm database giao dịch (OLTP), và đừng chạy báo cáo phân tích nặng trên database OLTP.</p>

<h3>Đặt database ở đâu: Region và AZ</h3>
<ul>
<li>Đặt database <b>cùng Region, gần tầng ứng dụng</b>; trong private subnet riêng cho tầng dữ liệu.</li>
<li>Người dùng ở nhiều châu lục cần đọc nhanh: <b>Aurora Global Database</b>, <b>DynamoDB global tables</b>, cross-Region read replica, ElastiCache Global Datastore.</li>
<li>Cần ghi ở nhiều Region: <b>DynamoDB global tables</b> (multi-active).</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Giỏ hàng và phiên đăng nhập của khách nằm trong DynamoDB on-demand (key là mã khách, TTL 7 ngày). Trang "Top 10 bánh bán chạy hôm nay" từng tốn một truy vấn tổng hợp nặng trên Aurora mỗi lượt xem; Minh đưa kết quả vào ElastiCache với sorted set, TTL 60 giây. Tính năng "khách mua bánh này cũng mua…" dùng Neptune. Báo cáo doanh thu nhiều năm chạy trên Redshift, dữ liệu cũ hơn đọc từ S3 bằng Redshift Spectrum.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"key-value", "serverless", "single-digit millisecond at any scale" → <b>DynamoDB</b>; "unpredictable traffic" → <b>on-demand</b>.</li>
<li>"microsecond read latency for DynamoDB" → <b>DAX</b>.</li>
<li>"reduce database load for repeated read queries" → <b>ElastiCache</b>; "leaderboard", "session store with failover" → <b>Valkey/Redis OSS</b>.</li>
<li>"throttling on one partition", "hot key" → thiết kế lại <b>partition key</b> có nhiều giá trị.</li>
<li>"query by a non-key attribute without Scan" → <b>GSI</b>.</li>
<li>"MongoDB" → <b>DocumentDB</b>; "Cassandra" → <b>Keyspaces</b>; "graph/relationships" → <b>Neptune</b>; "data warehouse/OLAP" → <b>Redshift</b>.</li>
</ul></div>
`,
    summary: [
      "Quan hệ cho JOIN và giao dịch phức tạp; DynamoDB cho key-value quy mô lớn, độ trễ một chữ số mili giây, item tối đa 400 KB.",
      "1 RCU = 1 đọc strongly consistent/giây (hoặc 2 eventually consistent) cho item tới 4 KB; 1 WCU = 1 ghi/giây cho item tới 1 KB; on-demand cho tải khó đoán.",
      "Partition key nhiều giá trị, truy cập đều để tránh hot partition; GSI để truy vấn theo thuộc tính khác; LSI chỉ tạo lúc tạo bảng.",
      "Lazy loading chỉ cache khi miss (có thể stale); write-through giữ cache luôn mới; TTL giới hạn độ cũ.",
      "ElastiCache: Valkey/Redis OSS khi cần cấu trúc dữ liệu phong phú, nhân bản, failover; Memcached khi cần cache đơn giản đa luồng. DAX là cache micro giây riêng cho DynamoDB.",
      "Chuyên dụng: DocumentDB (MongoDB), Keyspaces (Cassandra), Neptune (graph), Redshift (data warehouse), OpenSearch (tìm kiếm, log).",
      "Toàn cầu: DynamoDB global tables (multi-active), Aurora Global Database, Global Datastore."
    ],
    terms: [
      ["non-relational (NoSQL)", "phi quan hệ"],
      ["read capacity unit (RCU)", "đơn vị capacity đọc của DynamoDB"],
      ["write capacity unit (WCU)", "đơn vị capacity ghi của DynamoDB"],
      ["on-demand capacity mode", "trả theo request, không cấp phát"],
      ["partition key", "khóa phân vùng của DynamoDB"],
      ["hot partition", "phân vùng bị dồn tải"],
      ["global secondary index (GSI)", "index với khóa khác bảng gốc"],
      ["lazy loading", "nạp cache khi miss"],
      ["write-through", "ghi cache cùng lúc ghi database"],
      ["time to live (TTL)", "thời gian sống của dữ liệu"],
      ["in-memory", "lưu trong RAM"],
      ["data warehouse", "kho dữ liệu phân tích (OLAP)"]
    ]
  },
// ───────────────────────── 3-9 ─────────────────────────
  {
    id: "3-9",
    module: 3,
    title: "Kiến trúc mạng hiệu năng cao: thiết kế VPC, load balancing, CloudFront và Global Accelerator",
    mins: 25,
    goals: [
      "Thiết kế VPC nhiều tầng: subnet, routing, địa chỉ IP đủ chỗ cho tương lai",
      "Chọn đúng load balancer (ALB, NLB, GWLB) và chiến lược cân bằng tải",
      "Phân biệt Amazon CloudFront với AWS Global Accelerator và chính sách routing của Route 53",
      "Đặt tài nguyên đúng chỗ (subnet, AZ, Region, edge) để đạt yêu cầu hiệu năng"
    ],
    html: `
<h3>Thiết kế địa chỉ IP cho VPC</h3>
<ul>
<li>CIDR IPv4 của VPC từ <b>/16</b> (65.536 địa chỉ) đến <b>/28</b> (16 địa chỉ). Hết chỗ thì gắn thêm <b>secondary CIDR</b>.</li>
<li>Mỗi subnet nằm trọn trong <b>một AZ</b>. AWS giữ lại <b>5 địa chỉ</b> trong mỗi subnet (4 đầu và 1 cuối): subnet /28 chỉ còn 11 địa chỉ dùng được.</li>
<li>Chọn CIDR <b>không trùng</b> với mạng on-premises và các VPC khác: VPC peering không tạo được giữa các VPC trùng hoặc chồng CIDR, và Transit Gateway/VPN cũng không định tuyến được.</li>
<li>Chừa chỗ cho tương lai: ENI của Lambda, pod của EKS, interface endpoint, load balancer đều ăn địa chỉ IP trong subnet.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Auto Scaling "không launch được instance" dù quota còn: có thể subnet đã <b>hết địa chỉ IP</b>. Subnet không đổi kích thước được; giải pháp là thêm subnet mới (hoặc secondary CIDR) rồi thêm vào Auto Scaling group.</p>
</div>

<h3>Kiến trúc nhiều tầng (multi-tier)</h3>
<table><tr><th>Tầng</th><th>Subnet</th><th>Route ra ngoài</th><th>Chứa</th></tr>
<tr><td>Public</td><td>Public, mỗi AZ một cái</td><td>0.0.0.0/0 → internet gateway</td><td>ALB/NLB internet-facing, NAT gateway</td></tr>
<tr><td>Application</td><td>Private</td><td>0.0.0.0/0 → NAT gateway</td><td>EC2, ECS task, Lambda</td></tr>
<tr><td>Data</td><td>Private (isolated)</td><td>Không có route ra internet</td><td>RDS, Aurora, ElastiCache</td></tr></table>
<p>Security group <b>stateful</b>, gắn ở mức instance, có thể tham chiếu security group khác (tầng data chỉ cho phép security group của tầng app). Network ACL <b>stateless</b>, ở mức subnet, có cả allow và deny.</p>
<p><b>NAT gateway</b> hỗ trợ 5 Gbps và tự scale tới 100 Gbps. NAT gateway kiểu zonal nằm trong một AZ: đặt <b>mỗi AZ một NAT gateway</b> để AZ này hỏng không kéo AZ kia mất đường ra, và tránh phí truyền dữ liệu chéo AZ. (Tài liệu hiện có thêm <i>regional NAT gateway</i> tự mở rộng qua các AZ.) Với IPv6, dùng <b>egress-only internet gateway</b> cho chiều đi ra.</p>
<p>Truy cập S3 và DynamoDB từ private subnet nên đi qua <b>gateway endpoint</b> (miễn phí) thay vì NAT gateway: nhanh hơn, rẻ hơn (bài 3-10).</p>

<h3>Ba loại load balancer</h3>
<table><tr><th></th><th>Application Load Balancer</th><th>Network Load Balancer</th><th>Gateway Load Balancer</th></tr>
<tr><td>Tầng OSI</td><td>7 (HTTP/HTTPS, gRPC, WebSocket)</td><td>4 (TCP, UDP, TLS)</td><td>3 (mọi gói IP, GENEVE cổng 6081)</td></tr>
<tr><td>Định tuyến theo</td><td>Path, host, header, method, query string, IP nguồn</td><td>Cổng/giao thức</td><td>—</td></tr>
<tr><td>Target</td><td>Instance, IP, Lambda, container</td><td>Instance, IP, ALB</td><td>Thiết bị ảo (firewall, IDS/IPS)</td></tr>
<tr><td>Điểm mạnh</td><td>Microservices, routing thông minh, xác thực, WAF</td><td>Hàng triệu request/giây, độ trễ cực thấp, <b>IP tĩnh</b> mỗi AZ (gắn được Elastic IP)</td><td>Chèn thiết bị kiểm tra lưu lượng của bên thứ ba một cách trong suốt</td></tr></table>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>ALB là lễ tân đọc nội dung thư rồi chuyển đúng phòng ban. NLB là băng chuyền tốc độ cao: không mở thư, chỉ nhìn địa chỉ và chuyển thật nhanh. GWLB là trạm soi chiếu an ninh mà mọi kiện hàng phải đi qua.</p>
</div>

<h3>Chiến lược cân bằng tải</h3>
<ul>
<li><b>Thuật toán của ALB</b>: round robin (mặc định); <b>least outstanding requests</b> gửi request tới target đang bận ít nhất, hợp khi thời gian xử lý các request chênh lệch nhiều; weighted random.</li>
<li><b>Cross-zone load balancing</b>: ALB luôn bật ở mức load balancer; NLB và GWLB <b>tắt theo mặc định</b>. Khi số target mỗi AZ không đều mà cross-zone tắt, target ở AZ ít máy bị dồn tải.</li>
<li><b>Sticky sessions</b> (cookie) giữ người dùng trên một target: tiện cho ứng dụng giữ session cục bộ nhưng làm tải lệch và cản trở scale-in. Tốt hơn là đưa session ra ElastiCache/DynamoDB.</li>
<li><b>Weighted target groups</b> của ALB để chia phần trăm lưu lượng cho phiên bản mới (blue/green, canary).</li>
<li><b>Health check</b> để chỉ gửi tới target khỏe; <b>connection draining</b> (deregistration delay) để request đang chạy kịp hoàn thành khi scale-in.</li>
</ul>
<p>Chọn nhanh: HTTP/HTTPS, routing theo URL, container nhiều service → <b>ALB</b>. TCP/UDP, game, IoT, cần IP tĩnh để đối tác whitelist, hiệu năng cực cao, hoặc làm front cho PrivateLink → <b>NLB</b>. Firewall bên thứ ba → <b>GWLB</b>.</p>

<h3>Amazon CloudFront: cache tại edge</h3>
<p><b>CloudFront</b> là CDN: phân phối nội dung qua mạng <b>edge location</b> toàn cầu, cache nội dung tĩnh và tăng tốc cả nội dung động (kết nối được tối ưu về origin). Origin có thể là S3 bucket hoặc HTTP server bất kỳ (ALB, EC2, on-premises).</p>
<ul>
<li><b>Cache behavior</b> theo path: <code>/static/*</code> TTL dài, <code>/api/*</code> không cache.</li>
<li>Tăng <b>cache hit ratio</b>: chỉ đưa vào cache key những header/cookie/query string thật sự cần.</li>
<li><b>Origin Shield</b>: thêm một lớp cache trước origin để giảm tải origin.</li>
<li><b>Origin group</b>: tự chuyển sang origin phụ khi origin chính lỗi.</li>
<li>Chạy code tại edge bằng CloudFront Functions hoặc Lambda@Edge.</li>
</ul>

<h3>AWS Global Accelerator: đường nhanh cho TCP/UDP</h3>
<p><b>Global Accelerator</b> cấp <b>hai địa chỉ IPv4 tĩnh</b> dạng anycast, phát ra từ mạng edge của AWS. Người dùng vào mạng AWS tại edge gần nhất rồi đi trên <b>mạng toàn cầu của AWS</b> tới endpoint (ALB, NLB, EC2, Elastic IP) ở một hay nhiều Region. Endpoint lỗi thì lưu lượng được chuyển gần như tức thì sang endpoint khỏe, không phụ thuộc cache DNS.</p>
<table><tr><th></th><th>CloudFront</th><th>Global Accelerator</th></tr>
<tr><td>Cơ chế</td><td>Cache nội dung tại edge</td><td>Không cache; tối ưu đường mạng tới ứng dụng</td></tr>
<tr><td>Giao thức</td><td>HTTP/HTTPS</td><td>TCP và UDP bất kỳ</td></tr>
<tr><td>Địa chỉ</td><td>Tên miền, IP thay đổi</td><td>2 IP tĩnh cố định</td></tr>
<tr><td>Hợp với</td><td>Website, ảnh, video, API cache được</td><td>Game, VoIP, IoT, API không cache được, cần IP tĩnh, failover đa Region nhanh</td></tr></table>

<h3>Route 53: định tuyến ở tầng DNS</h3>
<table><tr><th>Routing policy</th><th>Dùng khi</th></tr>
<tr><td><b>Latency</b></td><td>Ứng dụng ở nhiều Region, đưa người dùng tới Region có độ trễ thấp nhất</td></tr>
<tr><td><b>Geolocation</b></td><td>Theo vị trí người dùng: nội dung theo quốc gia, tuân thủ</td></tr>
<tr><td><b>Geoproximity</b></td><td>Theo vị trí tài nguyên, có thể dịch chuyển (bias) vùng phục vụ</td></tr>
<tr><td><b>Weighted</b></td><td>Chia theo tỉ lệ: thử nghiệm phiên bản mới</td></tr>
<tr><td><b>Failover</b></td><td>Active-passive</td></tr>
<tr><td><b>Multivalue answer</b></td><td>Trả tới 8 bản ghi khỏe mạnh ngẫu nhiên</td></tr></table>
<p>Latency routing chọn theo <i>độ trễ</i>, geolocation chọn theo <i>vị trí địa lý</i>: hai thứ này không phải lúc nào cũng trùng nhau.</p>

<h3>Đặt tài nguyên ở đâu</h3>
<ul>
<li>Thành phần trao đổi nhiều với nhau: <b>cùng AZ</b> (hoặc cluster placement group) để độ trễ thấp và không tốn phí chéo AZ; nhưng HA cần <b>nhiều AZ</b>: cân nhắc theo yêu cầu đề.</li>
<li>Người dùng tập trung ở một quốc gia: chọn Region gần họ. Toàn cầu: nội dung tĩnh qua CloudFront; ứng dụng đa Region + Route 53 latency hoặc Global Accelerator.</li>
<li>Người dùng ở một thành phố không có Region, cần độ trễ một chữ số mili giây: Local Zones.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>VPC của BánhNgon dùng CIDR 10.20.0.0/16, chia ba tầng trên ba AZ, mỗi subnet app là /20 để đủ IP cho container. ALB định tuyến <code>/api/orders/*</code> và <code>/api/menu/*</code> tới hai ECS service khác nhau. Ảnh bánh đi qua CloudFront. Riêng hệ thống máy POS tại tiệm kết nối TCP thuần và ngân hàng đối tác yêu cầu whitelist IP: Minh dùng NLB với Elastic IP, và Global Accelerator khi mở thêm Region Tokyo.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"path-based / host-based routing", "HTTP", "microservices" → <b>ALB</b>.</li>
<li>"static IP", "TCP/UDP", "millions of requests per second", "ultra-low latency" → <b>NLB</b>.</li>
<li>"third-party virtual firewall appliances", "inspect all traffic" → <b>Gateway Load Balancer</b>.</li>
<li>"cache static content globally" → <b>CloudFront</b>; "non-HTTP", "UDP gaming", "two static IPs", "fast regional failover" → <b>Global Accelerator</b>.</li>
<li>"route users to the Region with lowest latency" → <b>Route 53 latency routing</b>.</li>
<li>"private subnets need outbound internet" → <b>NAT gateway</b> ở mỗi AZ.</li>
</ul></div>
`,
    summary: [
      "VPC CIDR từ /16 đến /28, mỗi subnet thuộc một AZ và bị giữ 5 địa chỉ; chọn CIDR không chồng lấn và chừa chỗ cho tương lai.",
      "Ba tầng: public (ALB, NAT gateway), private app, private data; NAT gateway mỗi AZ một cái, scale tới 100 Gbps.",
      "ALB tầng 7 định tuyến theo nội dung; NLB tầng 4 cho TCP/UDP, IP tĩnh, hiệu năng cực cao; GWLB tầng 3 cho thiết bị bảo mật ảo.",
      "Cross-zone: ALB luôn bật, NLB/GWLB tắt mặc định; least outstanding requests khi thời gian xử lý không đều; tránh phụ thuộc sticky session.",
      "CloudFront cache HTTP tại edge; Global Accelerator cấp 2 IP tĩnh anycast và tối ưu đường đi cho TCP/UDP, failover nhanh giữa các Region.",
      "Route 53 latency routing đưa người dùng tới Region có độ trễ thấp nhất; geolocation theo vị trí người dùng."
    ],
    terms: [
      ["subnet tier", "tầng subnet (public, app, data)"],
      ["CIDR block", "dải địa chỉ IP của VPC/subnet"],
      ["NAT gateway", "cổng cho private subnet đi ra internet"],
      ["path-based routing", "định tuyến theo đường dẫn URL (ALB)"],
      ["cross-zone load balancing", "cân bằng tải chéo các AZ"],
      ["sticky sessions", "giữ người dùng trên cùng một target"],
      ["least outstanding requests", "gửi tới target đang bận ít nhất"],
      ["edge location", "điểm hiện diện của CloudFront gần người dùng"],
      ["cache hit ratio", "tỉ lệ request được trả từ cache"],
      ["anycast static IP", "IP tĩnh được quảng bá từ nhiều edge"],
      ["latency-based routing", "định tuyến DNS theo độ trễ"]
    ]
  },
// ───────────────────────── 3-10 ─────────────────────────
  {
    id: "3-10",
    module: 3,
    title: "Kết nối hybrid và đa VPC: VPN, Direct Connect, PrivateLink, Transit Gateway",
    mins: 22,
    goals: [
      "So sánh AWS Site-to-Site VPN, AWS Client VPN và AWS Direct Connect về băng thông, độ ổn định, thời gian triển khai",
      "Thiết kế kết nối hybrid vừa nhanh vừa có dự phòng",
      "Chọn giữa VPC peering, AWS Transit Gateway và AWS PrivateLink khi nối nhiều VPC",
      "Dùng gateway endpoint và interface endpoint để truy cập dịch vụ AWS không qua internet"
    ],
    html: `
<h3>Ba cách nối on-premises với AWS</h3>
<table><tr><th></th><th>Site-to-Site VPN</th><th>Direct Connect</th><th>Client VPN</th></tr>
<tr><td>Nối gì</td><td>Mạng công ty ↔ VPC</td><td>Mạng công ty ↔ AWS</td><td>Máy của từng người dùng ↔ VPC</td></tr>
<tr><td>Đường truyền</td><td>IPsec, thường qua internet</td><td>Đường riêng, không qua nhà cung cấp internet</td><td>TLS (OpenVPN) qua internet</td></tr>
<tr><td>Băng thông</td><td>Tới 1,25 Gbps mỗi tunnel</td><td>Dedicated: 1, 10, 100, 400 Gbps; hosted: 50 Mbps–25 Gbps</td><td>Theo kết nối người dùng</td></tr>
<tr><td>Độ ổn định</td><td>Phụ thuộc internet</td><td>Ổn định, độ trễ nhất quán</td><td>Phụ thuộc internet</td></tr>
<tr><td>Thời gian có được</td><td>Nhanh (cấu hình xong là chạy)</td><td>Lâu (cần kéo/thuê đường vật lý)</td><td>Nhanh</td></tr>
<tr><td>Mã hóa</td><td>Có sẵn (IPsec)</td><td><b>Không mã hóa mặc định</b></td><td>Có sẵn</td></tr></table>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>VPN là đi xe bọc thép trên đường công cộng: an toàn, có ngay, nhưng kẹt xe thì chịu. Direct Connect là thuê hẳn một làn đường riêng: nhanh và đều, nhưng phải chờ làm đường và mặc định xe không bọc thép.</p>
</div>

<h3>AWS Site-to-Site VPN</h3>
<ul>
<li>Mỗi kết nối VPN có <b>hai tunnel</b> để dự phòng, kết thúc ở virtual private gateway (một VPC) hoặc Transit Gateway (nhiều VPC).</li>
<li>Tunnel chuẩn tới <b>1,25 Gbps</b>. Cần hơn: gắn VPN vào <b>Transit Gateway</b> và dùng <b>ECMP</b> gộp nhiều tunnel (cần định tuyến động BGP). Tài liệu hiện còn có Large Bandwidth Tunnel tới 5 Gbps cho attachment Transit Gateway/Cloud WAN.</li>
<li><b>Accelerated Site-to-Site VPN</b> dùng Global Accelerator đưa lưu lượng vào mạng AWS ở edge gần nhất, giảm ảnh hưởng của internet; chỉ hỗ trợ VPN gắn vào Transit Gateway.</li>
</ul>

<h3>AWS Direct Connect</h3>
<ul>
<li><b>Dedicated connection</b>: cổng vật lý riêng 1, 10, 100 hoặc 400 Gbps. <b>Hosted connection</b>: qua đối tác, từ 50 Mbps tới 25 Gbps.</li>
<li><b>Virtual interface (VIF)</b>: <i>private</i> VIF vào VPC bằng IP private; <i>public</i> VIF tới dịch vụ công khai của AWS (S3…); <i>transit</i> VIF tới Transit Gateway qua Direct Connect gateway.</li>
<li><b>Direct Connect gateway</b>: tài nguyên toàn cầu, từ một kết nối tới được VPC ở nhiều Region.</li>
<li><b>LAG</b> gộp nhiều dedicated connection cùng tốc độ thành một đường logic.</li>
<li><b>Mã hóa</b>: chạy Site-to-Site VPN trên Direct Connect (IPsec) hoặc dùng MACsec.</li>
</ul>
<p><b>Dự phòng</b>: mức cao nhất là các kết nối riêng biệt kết thúc trên thiết bị khác nhau ở <b>nhiều hơn một Direct Connect location</b>. Phương án tiết kiệm phổ biến trong đề: <b>Direct Connect làm đường chính, Site-to-Site VPN làm đường dự phòng</b>.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Cần kết nối ngay trong tuần này" → VPN, vì Direct Connect cần thời gian triển khai. "Cần thông lượng ổn định, độ trễ nhất quán, chuyển lượng lớn dữ liệu hằng ngày" → Direct Connect. "Cần mã hóa trên Direct Connect" → thêm VPN hoặc MACsec; Direct Connect tự nó không mã hóa.</p>
</div>

<h3>AWS Client VPN</h3>
<p><b>Client VPN</b> là VPN cho từng người dùng (nhân viên làm việc từ xa), được quản lý hoàn toàn, dùng client dựa trên OpenVPN, tự scale theo số người kết nối. Người dùng truy cập được tài nguyên trong VPC và cả mạng on-premises nối với VPC đó. Đừng nhầm với Site-to-Site VPN (nối cả mạng văn phòng).</p>

<h3>Nối nhiều VPC: peering hay Transit Gateway</h3>
<table><tr><th></th><th>VPC peering</th><th>AWS Transit Gateway</th></tr>
<tr><td>Mô hình</td><td>Từng cặp VPC</td><td>Hub-and-spoke: mọi VPC, VPN, Direct Connect nối vào một hub</td></tr>
<tr><td>Transitive routing</td><td><b>Không</b>: A–B và B–C không cho A tới C</td><td>Có, điều khiển bằng route table của Transit Gateway</td></tr>
<tr><td>Quy mô</td><td>Vài VPC; n VPC full mesh cần n(n−1)/2 kết nối</td><td>Rất nhiều VPC; peering liên Region giữa các Transit Gateway</td></tr>
<tr><td>Chi phí</td><td>Không phí theo giờ cho kết nối</td><td>Tính theo attachment và dữ liệu xử lý</td></tr></table>
<p>Đề viết "số VPC sẽ tăng nhanh", "quản lý tập trung", "on-premises cần tới mọi VPC", "đơn giản hóa routing" → <b>Transit Gateway</b>. Hai, ba VPC nối cố định, chi phí thấp nhất → <b>VPC peering</b>. Chia sẻ subnet của một VPC cho nhiều account (VPC sharing qua AWS RAM) là cách khác để giảm số VPC.</p>

<h3>AWS PrivateLink và VPC endpoint</h3>
<p><b>AWS PrivateLink</b> cho phép kết nối riêng tư từ VPC tới một dịch vụ như thể dịch vụ nằm trong VPC, không cần internet gateway, NAT, IP public.</p>
<table><tr><th>Loại</th><th>Dịch vụ</th><th>Cách hoạt động</th><th>Phí</th></tr>
<tr><td><b>Gateway endpoint</b></td><td>Chỉ <b>Amazon S3 và DynamoDB</b></td><td>Thêm route (prefix list) vào route table</td><td>Miễn phí</td></tr>
<tr><td><b>Interface endpoint</b> (PrivateLink)</td><td>Hầu hết dịch vụ AWS, dịch vụ của bạn hoặc của đối tác</td><td>ENI có IP private trong subnet; truy cập được từ on-premises qua VPN/Direct Connect</td><td>Theo giờ và theo GB</td></tr></table>
<p>Dùng PrivateLink để <b>phơi một dịch vụ</b> (đặt sau NLB, tạo endpoint service) cho hàng trăm VPC/khách hàng mà không mở toàn bộ mạng như peering, và <b>không lo trùng CIDR</b>. Quy tắc: muốn nối <i>mạng với mạng</i> → peering/Transit Gateway; muốn chia sẻ <i>một dịch vụ</i> → PrivateLink.</p>

<h3>Mạng cho tương lai: thiết kế để scale</h3>
<ul>
<li>Lập kế hoạch CIDR không chồng lấn cho mọi VPC, mọi Region và on-premises ngay từ đầu.</li>
<li>Dùng Transit Gateway làm hub; Direct Connect gateway + transit VIF để một đường Direct Connect phục vụ nhiều VPC, nhiều Region.</li>
<li>Băng thông hybrid: tăng bằng LAG (Direct Connect) hoặc ECMP (VPN trên Transit Gateway).</li>
<li>Dịch vụ dùng chung (shared services VPC) phơi qua PrivateLink hoặc Transit Gateway.</li>
</ul>

<h3>Bảng chọn nhanh</h3>
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Kết nối hybrid mã hóa, có nhanh, chi phí thấp</td><td>Site-to-Site VPN</td></tr>
<tr><td>Băng thông lớn, ổn định, độ trễ nhất quán</td><td>Direct Connect (+VPN dự phòng)</td></tr>
<tr><td>Nhân viên từ xa vào VPC</td><td>Client VPN</td></tr>
<tr><td>EC2 trong private subnet đọc S3, không qua internet, rẻ nhất</td><td>Gateway endpoint</td></tr>
<tr><td>Gọi API dịch vụ AWS khác (SQS, KMS, ECR…) riêng tư</td><td>Interface endpoint</td></tr>
<tr><td>Cung cấp dịch vụ SaaS riêng tư cho VPC khách hàng</td><td>PrivateLink (NLB + endpoint service)</td></tr>
<tr><td>Hàng chục VPC + on-premises</td><td>Transit Gateway</td></tr></table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Nhà máy bánh trung tâm đẩy 2 TB dữ liệu cảm biến lò nướng lên AWS mỗi đêm và hệ thống ERP tại chỗ gọi API nội bộ liên tục. Minh đặt Direct Connect 1 Gbps làm đường chính, Site-to-Site VPN dự phòng, cả hai vào Transit Gateway, nơi 12 VPC của các nhóm sản phẩm cùng nối vào. Dịch vụ tính điểm khách hàng thân thiết được phơi cho đối tác giao hàng qua PrivateLink: đối tác chỉ thấy đúng một endpoint, không thấy mạng của BánhNgon.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"consistent network performance", "dedicated", "large data transfers" → <b>Direct Connect</b>.</li>
<li>"quickly", "encrypted over the internet", "low cost" → <b>Site-to-Site VPN</b>; "backup for Direct Connect" → VPN.</li>
<li>"remote employees" → <b>Client VPN</b>.</li>
<li>"many VPCs", "transitive", "central hub" → <b>Transit Gateway</b>.</li>
<li>"expose a service privately to other VPCs/accounts", "overlapping CIDRs" → <b>PrivateLink</b>.</li>
<li>"private access to S3/DynamoDB at no additional cost" → <b>gateway endpoint</b>.</li>
</ul></div>
`,
    summary: [
      "Site-to-Site VPN: IPsec, hai tunnel, tới 1,25 Gbps mỗi tunnel, triển khai nhanh; tăng băng thông bằng ECMP trên Transit Gateway.",
      "Direct Connect: đường riêng, dedicated 1/10/100/400 Gbps, hosted 50 Mbps–25 Gbps, ổn định nhưng không mã hóa mặc định và cần thời gian triển khai.",
      "Mẫu phổ biến: Direct Connect chính + VPN dự phòng; dự phòng tối đa là nhiều kết nối ở nhiều location.",
      "VPC peering không transitive, hợp với vài VPC; Transit Gateway là hub cho nhiều VPC và on-premises.",
      "Gateway endpoint (miễn phí) chỉ cho S3 và DynamoDB; interface endpoint (PrivateLink) cho hầu hết dịch vụ khác và dịch vụ riêng.",
      "PrivateLink chia sẻ một dịch vụ, không mở cả mạng và không vướng trùng CIDR."
    ],
    terms: [
      ["Site-to-Site VPN", "VPN IPsec nối mạng công ty với VPC"],
      ["dedicated connection", "kết nối Direct Connect cổng vật lý riêng"],
      ["hosted connection", "kết nối Direct Connect qua đối tác"],
      ["virtual interface (VIF)", "giao diện ảo trên Direct Connect"],
      ["Direct Connect gateway", "cổng toàn cầu nối một kết nối tới nhiều Region"],
      ["transitive routing", "định tuyến bắc cầu qua mạng trung gian"],
      ["hub-and-spoke", "mô hình trục – nan hoa (Transit Gateway)"],
      ["gateway endpoint", "VPC endpoint cho S3 và DynamoDB qua route table"],
      ["interface endpoint", "VPC endpoint dạng ENI (PrivateLink)"],
      ["ECMP", "định tuyến đa đường chi phí bằng nhau để gộp băng thông"],
      ["consistent network performance", "hiệu năng mạng ổn định, nhất quán"]
    ]
  },
// ───────────────────────── 3-11 ─────────────────────────
  {
    id: "3-11",
    module: 3,
    title: "Thu nạp và biến đổi dữ liệu: Kinesis, Firehose, Glue, Athena, Lake Formation, data lake",
    mins: 28,
    goals: [
      "Chọn mẫu thu nạp dữ liệu theo tần suất: real-time, near real-time, batch",
      "Phân biệt Kinesis Data Streams, Amazon Data Firehose, Managed Service for Apache Flink và Amazon MSK",
      "Biến đổi dữ liệu bằng AWS Glue, kể cả đổi .csv sang .parquet",
      "Xây và bảo mật data lake trên S3 với Glue Data Catalog và AWS Lake Formation",
      "Chọn dịch vụ phân tích và trực quan hóa: Athena, Redshift, EMR, OpenSearch, Amazon Quick"
    ],
    html: `
<h3>Tần suất quyết định kiến trúc</h3>
<table><tr><th>Mẫu thu nạp</th><th>Độ trễ</th><th>Dịch vụ</th></tr>
<tr><td><b>Real-time streaming</b></td><td>Dưới một giây đến vài giây</td><td>Kinesis Data Streams, Amazon MSK (+ Lambda, Managed Service for Apache Flink)</td></tr>
<tr><td><b>Near real-time</b></td><td>Vài giây đến vài phút</td><td>Amazon Data Firehose</td></tr>
<tr><td><b>Batch</b> theo lịch</td><td>Giờ, ngày</td><td>AWS Glue job, DataSync, AWS DMS, Transfer Family, S3 upload</td></tr>
<tr><td><b>Một lần, khối lượng lớn</b></td><td>Ngày, tuần</td><td>DataSync, Snow Family (bài 3-4)</td></tr></table>
<p>Đọc đề, gạch chân ba thứ: <b>tần suất</b> (real-time hay hằng đêm), <b>kích thước/tốc độ</b> (bao nhiêu MB mỗi giây, bao nhiêu TB), và <b>ai tiêu thụ</b> (một đích lưu trữ hay nhiều ứng dụng).</p>

<h3>Amazon Kinesis Data Streams</h3>
<p><b>Kinesis Data Streams</b> thu và lưu luồng bản ghi theo thời gian thực; từ lúc ghi tới lúc đọc được thường dưới 1 giây. Nhiều ứng dụng consumer đọc cùng một stream, <b>đọc lại (replay)</b> được trong thời gian lưu giữ.</p>
<ul>
<li>Stream gồm các <b>shard</b>. Mỗi shard: ghi tới <b>1 MB/giây hoặc 1.000 bản ghi/giây</b>, đọc tới <b>2 MB/giây</b>. Thứ tự được giữ trong từng shard (theo partition key).</li>
<li><b>Capacity mode</b>: <i>on-demand</i> tự co giãn, không cần tính số shard; <i>provisioned</i> bạn tự chọn số shard.</li>
<li><b>Retention</b>: mặc định <b>24 giờ</b>, kéo dài tới <b>365 ngày</b>.</li>
<li><b>Enhanced fan-out</b>: mỗi consumer được riêng tới 2 MB/giây mỗi shard, dùng khi nhiều consumer cùng đọc và cần độ trễ thấp.</li>
<li>Consumer: Lambda (event source mapping), ứng dụng KCL trên EC2/container, Managed Service for Apache Flink, Firehose.</li>
</ul>
<p>Lỗi <code>ProvisionedThroughputExceeded</code> khi ghi → thêm shard (hoặc chuyển on-demand) và chọn partition key phân bố đều.</p>
<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Kinesis Data Streams là băng chuyền sushi: món (bản ghi) chạy liên tục, nhiều khách (consumer) cùng lấy, món nằm trên băng chuyền một thời gian nên ai đến muộn vẫn lấy được. SQS thì giống phát số thứ tự: mỗi số chỉ một nhân viên xử lý, xong là hủy.</p>
</div>

<h3>Amazon Data Firehose</h3>
<p><b>Amazon Data Firehose</b> (trước đây thường gọi là Kinesis Data Firehose) là dịch vụ <b>giao</b> dữ liệu streaming tới đích, được quản lý hoàn toàn: không viết ứng dụng consumer, không quản lý shard. Đích: <b>Amazon S3, Amazon Redshift, Amazon OpenSearch Service, Splunk, bảng Apache Iceberg, HTTP endpoint</b> và một số đối tác.</p>
<ul>
<li><b>Buffer</b> theo kích thước hoặc thời gian (0–900 giây với các đích chính) rồi ghi theo lô → near real-time.</li>
<li><b>Biến đổi</b> bản ghi bằng Lambda trước khi giao.</li>
<li><b>Record format conversion</b>: đổi JSON sang <b>Apache Parquet hoặc ORC</b> trước khi ghi S3, dùng schema trong Glue Data Catalog.</li>
<li>Nén, mã hóa, dynamic partitioning theo khóa trong dữ liệu.</li>
</ul>
<table><tr><th></th><th>Kinesis Data Streams</th><th>Amazon Data Firehose</th></tr>
<tr><td>Vai trò</td><td>Lưu và cho nhiều consumer xử lý</td><td>Giao tới đích lưu trữ/phân tích</td></tr>
<tr><td>Độ trễ</td><td>Real-time</td><td>Near real-time (có buffer)</td></tr>
<tr><td>Replay</td><td>Có</td><td>Không</td></tr>
<tr><td>Vận hành</td><td>Chọn mode/shard, viết consumer</td><td>Gần như không</td></tr></table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Đưa clickstream vào S3 với ít công vận hành nhất" → Firehose. "Nhiều ứng dụng cần xử lý cùng dữ liệu trong vài trăm mili giây và có thể đọc lại" → Kinesis Data Streams. Hai dịch vụ thường đi cùng: Streams nhận, Firehose đọc từ Streams và giao vào S3.</p>
</div>

<h3>Xử lý stream: Flink, MSK, Kinesis Video Streams</h3>
<ul>
<li><b>Amazon Managed Service for Apache Flink</b> (tên cũ: Kinesis Data Analytics): chạy ứng dụng Apache Flink (Java, Scala, Python, SQL) để phân tích stream theo cửa sổ thời gian, phát hiện bất thường, tổng hợp liên tục.</li>
<li><b>Amazon MSK</b>: Apache Kafka được quản lý. Chọn khi đề nhắc <b>Kafka</b>, cần giữ nguyên ứng dụng Kafka có sẵn; MSK Serverless không cần quản lý capacity.</li>
<li><b>Amazon Kinesis Video Streams</b>: thu video trực tiếp từ camera/thiết bị vào AWS để phát lại, phân tích, ML. Stream <i>video</i> → dịch vụ này, không phải Data Streams.</li>
</ul>

<h3>AWS Glue: ETL serverless và đổi định dạng</h3>
<p><b>AWS Glue</b> là dịch vụ tích hợp dữ liệu serverless.</p>
<ul>
<li><b>Glue Data Catalog</b>: kho metadata trung tâm (database, bảng, schema, partition) mà Athena, Redshift Spectrum, EMR cùng dùng.</li>
<li><b>Crawler</b>: quét dữ liệu (S3, JDBC), suy ra schema và ghi bảng vào Data Catalog.</li>
<li><b>ETL job</b> (Spark hoặc Python shell): đọc, biến đổi, ghi. Bài toán điển hình: <b>đổi .csv/JSON sang .parquet</b>, nén và partition theo ngày.</li>
<li><b>Job bookmark</b>: nhớ dữ liệu đã xử lý để lần chạy sau chỉ xử lý phần mới.</li>
<li>Glue streaming ETL đọc từ Kinesis/Kafka; <b>Glue DataBrew</b> chuẩn bị dữ liệu trực quan, không cần code.</li>
</ul>
<p><b>Vì sao Parquet?</b> Parquet và ORC là định dạng <b>cột</b> (columnar): truy vấn chỉ đọc các cột cần, nén tốt hơn. Với Athena (tính tiền theo lượng dữ liệu quét), đổi CSV sang Parquet + partition vừa <b>nhanh hơn</b> vừa <b>rẻ hơn</b>.</p>
<div class="flow"><span>CSV thô trong S3</span><span>Glue crawler → Data Catalog</span><span>Glue ETL job → Parquet, partition theo ngày</span><span>Athena / Redshift Spectrum / Amazon Quick</span></div>

<h3>Truy vấn và xử lý: Athena, Redshift, EMR, OpenSearch</h3>
<table><tr><th>Dịch vụ</th><th>Chọn khi</th></tr>
<tr><td><b>Amazon Athena</b></td><td>SQL ad-hoc trực tiếp trên S3, serverless, trả theo truy vấn; federated query tới nguồn khác</td></tr>
<tr><td><b>Amazon Redshift</b></td><td>Data warehouse cho BI phức tạp, nhiều người dùng, truy vấn lặp lại; nạp bằng COPY song song từ S3; streaming ingestion từ Kinesis/MSK; Spectrum đọc S3</td></tr>
<tr><td><b>Amazon EMR</b></td><td>Cần Spark/Hadoop/Hive, kiểm soát cụm, xử lý rất lớn với code có sẵn; EMR Serverless nếu không muốn quản lý cụm</td></tr>
<tr><td><b>AWS Glue</b></td><td>ETL serverless, ít vận hành nhất</td></tr>
<tr><td><b>Amazon OpenSearch Service</b></td><td>Tìm kiếm, phân tích log gần thời gian thực, dashboard vận hành</td></tr>
<tr><td><b>AWS Lambda</b></td><td>Biến đổi nhẹ theo sự kiện (file mới trong S3, bản ghi từ stream)</td></tr></table>
<p>Tối ưu Athena: <b>partition</b> dữ liệu, dùng <b>định dạng cột</b>, <b>nén</b>, tránh quá nhiều file nhỏ.</p>

<h3>Data lake và AWS Lake Formation</h3>
<p><b>Data lake</b> là kho trung tâm trên <b>Amazon S3</b> chứa dữ liệu thô lẫn đã xử lý ở mọi định dạng, tách lưu trữ khỏi compute. Thường chia vùng: raw → cleaned/curated → analytics.</p>
<p><b>AWS Lake Formation</b> giúp dựng, quản trị và <b>bảo mật</b> data lake tập trung: thay vì viết bucket policy và IAM policy rời rạc cho từng dịch vụ, bạn cấp quyền kiểu database (GRANT) trên bảng trong Data Catalog, chi tiết tới <b>cột, hàng và ô</b> (column-, row-, cell-level), dùng <b>LF-Tags</b> để phân quyền theo nhãn, và chia sẻ liên account. Quyền này được thực thi nhất quán ở Athena, Redshift Spectrum, EMR, Glue, Amazon Quick.</p>
<p>Bảo mật data lake còn gồm: mã hóa SSE-KMS, chặn truy cập công khai, VPC endpoint cho S3, CloudTrail ghi lại truy cập.</p>

<h3>Trực quan hóa: Amazon Quick</h3>
<p><b>Amazon Quick</b> là tên trong exam guide hiện nay; đây là dịch vụ BI trước đây mang tên <b>Amazon QuickSight</b> (tài liệu AWS hiện gọi là AWS Quick, tính năng dashboard là Quick Sight). Dịch vụ serverless, tạo dashboard tương tác từ Athena, Redshift, RDS, S3, OpenSearch…; engine in-memory <b>SPICE</b> giúp dashboard nhanh mà không phải truy vấn nguồn mỗi lần; hỗ trợ phân quyền mức hàng và nhúng dashboard vào ứng dụng. Đề viết "business users", "interactive dashboards", "visualize" → Amazon Quick. Dashboard vận hành trên log → OpenSearch Dashboards.</p>
<p><b>AWS Data Exchange</b>: tìm, đăng ký và dùng dữ liệu của bên thứ ba (thị trường, thời tiết…) đưa thẳng vào S3/Redshift.</p>

<h3>Bảo mật điểm thu nạp</h3>
<ul>
<li>Producer trong VPC gửi tới Kinesis/Firehose qua <b>interface VPC endpoint</b> (PrivateLink), không cần internet gateway hay NAT.</li>
<li>Mã hóa khi truyền bằng TLS; mã hóa lưu trữ bằng <b>server-side encryption với KMS</b> cho Kinesis Data Streams, Firehose, S3.</li>
<li>IAM role tối thiểu cho từng producer/consumer; thiết bị bên ngoài gửi qua API Gateway hoặc Transfer Family thay vì cấp khóa dài hạn.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Mỗi lượt xem và đặt bánh trên app sinh một sự kiện. App gửi vào Kinesis Data Streams (on-demand). Một Lambda đọc stream để cập nhật "bánh đang hot" trong vài giây; Firehose đọc cùng stream, đổi JSON sang Parquet và ghi vào S3 theo ngày. Mỗi đêm Glue job gộp và làm sạch dữ liệu. Nhóm marketing truy vấn bằng Athena và xem dashboard trên Amazon Quick; Lake Formation che cột số điện thoại khách hàng với mọi người trừ nhóm chăm sóc khách hàng.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li>"real-time", "multiple consumers", "replay", "ordered by key" → <b>Kinesis Data Streams</b>.</li>
<li>"deliver streaming data to S3/Redshift/OpenSearch", "near real-time", "no code / least operational overhead" → <b>Amazon Data Firehose</b>.</li>
<li>"Apache Kafka" → <b>Amazon MSK</b>; "Apache Flink / windowed analytics on streams" → <b>Managed Service for Apache Flink</b>.</li>
<li>"convert .csv to .parquet", "serverless ETL", "discover schema" → <b>AWS Glue</b> (job, crawler).</li>
<li>"ad hoc SQL on S3", "serverless", "no infrastructure" → <b>Athena</b>.</li>
<li>"fine-grained (column/row-level) access to the data lake" → <b>Lake Formation</b>.</li>
<li>"dashboards for business users" → <b>Amazon Quick</b>.</li>
</ul></div>
`,
    summary: [
      "Chọn theo tần suất: real-time → Kinesis Data Streams/MSK; near real-time → Amazon Data Firehose; batch → Glue, DataSync, DMS.",
      "Kinesis Data Streams: mỗi shard ghi 1 MB/giây hoặc 1.000 bản ghi/giây, đọc 2 MB/giây; lưu 24 giờ mặc định, tối đa 365 ngày; nhiều consumer và replay được.",
      "Firehose giao dữ liệu tới S3, Redshift, OpenSearch, Splunk… có buffer, biến đổi bằng Lambda và đổi JSON sang Parquet/ORC.",
      "Glue: crawler suy ra schema vào Data Catalog, ETL job serverless đổi CSV sang Parquet, job bookmark chỉ xử lý dữ liệu mới.",
      "Athena truy vấn SQL serverless trên S3; partition, định dạng cột và nén làm truy vấn nhanh và rẻ hơn.",
      "Lake Formation phân quyền tập trung cho data lake tới mức cột, hàng, ô; Amazon Quick (trước là QuickSight) để làm dashboard.",
      "Điểm thu nạp an toàn: interface VPC endpoint, TLS, mã hóa KMS, IAM role tối thiểu."
    ],
    terms: [
      ["data ingestion", "thu nạp dữ liệu"],
      ["near real-time", "gần thời gian thực (vài giây đến vài phút)"],
      ["shard", "đơn vị capacity của Kinesis Data Streams"],
      ["enhanced fan-out", "throughput đọc riêng cho từng consumer"],
      ["buffering", "gom dữ liệu thành lô trước khi giao"],
      ["ETL", "trích xuất, biến đổi, nạp dữ liệu"],
      ["crawler", "trình quét suy ra schema của Glue"],
      ["Data Catalog", "kho metadata trung tâm của Glue"],
      ["columnar format", "định dạng lưu theo cột (Parquet, ORC)"],
      ["data lake", "kho dữ liệu thô và đã xử lý trên S3"],
      ["fine-grained access control", "phân quyền chi tiết tới cột/hàng"],
      ["ad hoc query", "truy vấn tức thời, không định trước"]
    ]
  },
);

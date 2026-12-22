/* Bài học — module 4: Design Cost-Optimized Architectures. */
(window.CLF.course = window.CLF.course || []).push(
// ───────────────────────── 4-1 ─────────────────────────
  {
    id: "4-1",
    module: 4,
    title: "Tư duy tối ưu chi phí và bộ công cụ quản lý chi phí",
    mins: 20,
    goals: [
      "Nắm cách một solutions architect nghĩ về chi phí: đúng dịch vụ, đúng kích cỡ, đúng mô hình giá, và đo lường liên tục",
      "Dùng cost allocation tags và consolidated billing (AWS Organizations) để biết tiền đang tiêu ở đâu, cho ai",
      "Phân biệt AWS Cost Explorer, AWS Budgets (kèm budget actions) và AWS Cost and Usage Report",
      "Biết khi nào nhắc tới AWS Compute Optimizer, AWS Trusted Advisor và AWS Cost Anomaly Detection",
    ],
    html: `
<h3>Domain 4 hỏi gì và vì sao bài này đứng đầu?</h3>
<p>Domain 4 (Design Cost-Optimized Architectures) chiếm <b>20%</b> số câu tính điểm, chia thành bốn task: lưu trữ (4.1), compute (4.2), database (4.3) và mạng (4.4). Cả bốn task đều có chung hai dòng kiến thức: <b>AWS cost management service features</b> (cost allocation tags, multi-account billing) và <b>AWS cost management tools</b> (AWS Cost Explorer, AWS Budgets, AWS Cost and Usage Report). Bài này dạy phần chung đó, các bài sau đi vào từng task.</p>
<p>Ở mức CLF-C02 bạn chỉ cần biết "công cụ nào làm gì". Ở mức SAA-C03, đề đưa một tình huống có ràng buộc (nhiều account, cần chặn chi tiêu tự động, cần phân tích từng resource theo giờ…) và bạn phải chọn <b>đúng một</b> công cụ hoặc tính năng khớp với mọi ràng buộc.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Quản lý chi phí trên AWS giống quản lý tiền của một chuỗi cửa hàng. <b>Tags</b> là nhãn dán lên từng hóa đơn để biết của cửa hàng nào. <b>Consolidated billing</b> là gom mọi hóa đơn về một sổ để được giá sỉ. <b>Cost Explorer</b> là biểu đồ nhìn lại và dự đoán. <b>Budgets</b> là hạn mức kèm chuông báo. <b>Cost and Usage Report</b> là sổ cái chi tiết từng dòng để kế toán tự phân tích.</p>
</div>

<h3>Bốn câu hỏi của người thiết kế tiết kiệm</h3>
<p>Trước khi nhớ tên công cụ, hãy nhớ bốn câu hỏi mà mọi câu "MOST cost-effective" đều xoay quanh:</p>
<table><tr><th>Câu hỏi</th><th>Ví dụ quyết định</th></tr>
<tr><td><b>Đúng dịch vụ chưa?</b></td><td>File log hiếm đọc để trên S3 thay vì ổ EBS; job chạy vài phút dùng Lambda thay vì EC2 bật cả ngày</td></tr>
<tr><td><b>Đúng kích cỡ chưa?</b> (right sizing)</td><td>Instance, volume, database vừa với tải thật, không "mua dư cho chắc"</td></tr>
<tr><td><b>Đúng mô hình giá chưa?</b></td><td>Tải ổn định dùng Savings Plans / Reserved Instances; tải chịu được gián đoạn dùng Spot; dữ liệu lạnh dùng storage class lạnh</td></tr>
<tr><td><b>Có đo và phân bổ được không?</b></td><td>Tag, account riêng cho từng môi trường, báo cáo và cảnh báo</td></tr></table>
<p>Một điểm rất hay bị quên: "rẻ nhất" trong đề luôn đi kèm điều kiện. Phương án rẻ hơn nhưng vi phạm một yêu cầu (độ sẵn sàng, thời gian lấy dữ liệu, tuân thủ) là phương án <b>sai</b>.</p>

<h3>Cost allocation tags: dán nhãn để phân bổ chi phí</h3>
<p><b>Tag</b> là cặp key–value gắn lên resource (ví dụ <code>CostCenter=marketing</code>). Tag thường chỉ giúp tổ chức resource. Muốn tag xuất hiện trong dữ liệu chi phí, bạn phải <b>kích hoạt (activate)</b> nó thành <b>cost allocation tag</b> trong Billing and Cost Management console.</p>
<ul>
<li><b>User-defined tags</b>: do bạn tự đặt và tự gắn, ví dụ <code>Project</code>, <code>Environment</code>, <code>Owner</code>.</li>
<li><b>AWS-generated tags</b>: do AWS tạo và gắn, tiêu biểu là <code>aws:createdBy</code> (ai đã tạo resource).</li>
<li>Cả hai loại đều phải được <b>kích hoạt riêng</b> thì mới hiện trong Cost Explorer hay báo cáo phân bổ chi phí. Tag có thể mất tới <b>24 giờ</b> mới xuất hiện trong console; bấm activate thì trạng thái đổi ngay, nhưng báo cáo có thể mất thêm tới 24 giờ để cập nhật.</li>
<li>Trong một organization, <b>chỉ management account</b> (và account đơn lẻ không thuộc organization) mới vào được trình quản lý cost allocation tags.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Đề mô tả: "đội đã gắn tag <code>Project</code> lên mọi resource nhưng Cost Explorer không cho lọc theo tag đó". Nguyên nhân gần như luôn là <b>chưa activate tag làm cost allocation tag</b> ở management account. Đáp án không phải là tạo lại resource hay viết script tổng hợp.</p>
</div>

<h3>Multi-account billing: consolidated billing trong AWS Organizations</h3>
<p>Doanh nghiệp thường tách nhiều AWS account (prod, dev, từng phòng ban). <b>Consolidated billing</b> là tính năng của AWS Organizations: <b>management account</b> trả tiền cho mọi <b>member account</b>. Lợi ích:</p>
<ul>
<li><b>One bill</b>: một hóa đơn cho nhiều account, vẫn xem được chi phí từng account.</li>
<li><b>Combined usage</b>: mức dùng của mọi account được cộng lại để hưởng <b>volume pricing discounts</b> (bậc giá theo khối lượng, ví dụ dung lượng S3), và chia sẻ ưu đãi <b>Reserved Instances</b>, <b>Savings Plans</b> giữa các account.</li>
<li><b>No extra fee</b>: consolidated billing không tính thêm phí.</li>
</ul>
<p>Tách account cũng là cách phân bổ chi phí "cứng" nhất: mọi thứ trong account dev chắc chắn là chi phí dev, kể cả những khoản không gắn tag được. Thực tế thường kết hợp: <b>account theo môi trường/đơn vị + tag theo dự án</b>.</p>

<h3>AWS Cost Explorer: nhìn lại và dự báo</h3>
<p><b>AWS Cost Explorer</b> là giao diện biểu đồ để xem và phân tích chi phí, mức dùng. Bạn lọc và nhóm theo service, account, Region, tag…</p>
<ul>
<li>Xem dữ liệu tới <b>13 tháng gần nhất</b> và <b>dự báo (forecast) 18 tháng tới</b>.</li>
<li>Có <b>khuyến nghị mua Reserved Instances</b> và các báo cáo RI/Savings Plans (utilization, coverage).</li>
<li>Dùng giao diện thì miễn phí; gọi <b>Cost Explorer API</b> thì tính phí theo request.</li>
<li>Dữ liệu được làm mới ít nhất mỗi 24 giờ, nên đây không phải công cụ theo dõi "theo phút".</li>
</ul>
<p>Từ khóa nhận diện: <i>visualize</i>, <i>analyze trends</i>, <i>forecast</i>, <i>which service/account drives the cost</i>, không cần dựng hạ tầng phân tích.</p>

<h3>AWS Budgets và budget actions: đặt ngưỡng, báo động, tự hành động</h3>
<p><b>AWS Budgets</b> cho bạn đặt ngưỡng rồi nhận cảnh báo qua email hoặc Amazon SNS khi chi phí/mức dùng <b>thực tế</b> (actual) hoặc <b>dự báo</b> (forecasted) vượt ngưỡng. Các loại budget chính:</p>
<table><tr><th>Loại budget</th><th>Theo dõi</th></tr>
<tr><td><b>Cost budget</b></td><td>Số tiền chi (cả account, hoặc lọc theo service, tag, account…)</td></tr>
<tr><td><b>Usage budget</b></td><td>Lượng dùng của một hay nhiều dịch vụ</td></tr>
<tr><td><b>RI / Savings Plans utilization budget</b></td><td>Cảnh báo khi cam kết đã mua bị <b>dùng không hết</b> (utilization tụt dưới ngưỡng)</td></tr>
<tr><td><b>RI / Savings Plans coverage budget</b></td><td>Cảnh báo khi tỉ lệ mức dùng <b>được cam kết che phủ</b> tụt dưới ngưỡng</td></tr></table>
<p><b>Budget actions</b> biến cảnh báo thành hành động: khi vượt ngưỡng, Budgets có thể <b>áp một IAM policy</b>, áp một <b>service control policy (SCP)</b>, hoặc <b>nhắm vào các instance Amazon EC2 / Amazon RDS cụ thể</b> (dừng chúng). Action chạy <b>tự động</b> hoặc chờ <b>bạn phê duyệt</b>. Từ management account bạn áp được SCP lên account khác, nhưng không nhắm được instance EC2/RDS ở account khác.</p>
<p>Lưu ý: thông tin của Budgets được cập nhật tối đa <b>ba lần mỗi ngày</b>, nên giữa lúc phát sinh chi phí và lúc nhận cảnh báo có độ trễ. Budgets không phải "cầu dao" cắt tiền tức thì.</p>
<div class="flow"><span>Gắn tag + activate</span><span>Budget lọc theo tag/account</span><span>Vượt 80% (forecast)</span><span>SNS/email + budget action (IAM policy, SCP, dừng EC2/RDS)</span></div>

<h3>AWS Cost and Usage Report (CUR): dữ liệu chi tiết nhất</h3>
<p><b>AWS Cost and Usage Report</b> chứa bộ dữ liệu chi phí và mức dùng <b>đầy đủ nhất</b> mà AWS cung cấp. Báo cáo được ghi vào <b>S3 bucket của bạn</b>, chia theo <b>giờ, ngày hoặc tháng</b>, theo sản phẩm, theo từng resource, theo tag. Bạn truy vấn bằng <b>Amazon Athena</b>, nạp vào <b>Amazon Redshift</b> hoặc dựng dashboard bằng <b>Amazon Quick</b> (tên cũ: Amazon QuickSight).</p>
<p>Hiện nay AWS đưa CUR vào tính năng <b>AWS Data Exports</b>: bảng <b>CUR 2.0</b> là cách mới và được khuyến nghị để nhận dữ liệu chi tiết; CUR kiểu cũ được gọi là "Legacy CUR". Đề thi vẫn dùng tên <i>AWS Cost and Usage Report</i>.</p>
<p>Từ khóa nhận diện: <i>most granular / most detailed</i>, <i>line items</i>, <i>resource-level, hourly</i>, <i>query with SQL (Athena)</i>, <i>custom BI dashboard</i>.</p>

<h3>Ba công cụ khuyến nghị nên biết tên</h3>
<ul>
<li><b>AWS Compute Optimizer</b>: phân tích cấu hình và metric sử dụng (mặc định nhìn lại 14 ngày metric CloudWatch) để đưa <b>khuyến nghị right sizing</b> và tìm resource nhàn rỗi, cho EC2, Auto Scaling groups, <b>EBS volumes</b>, Lambda, ECS trên Fargate, RDS/Aurora… Phải opt in mới chạy.</li>
<li><b>AWS Trusted Advisor</b>: kiểm tra môi trường theo best practice và gợi ý cơ hội <b>tiết kiệm tiền</b>, cải thiện hiệu năng, độ sẵn sàng, bảo mật. Toàn bộ check chỉ có với gói AWS Business Support+, AWS Enterprise Support hoặc AWS Unified Operations.</li>
<li><b>AWS Cost Anomaly Detection</b>: dùng machine learning để phát hiện và cảnh báo <b>chi tiêu bất thường</b> mà bạn không cần tự đặt ngưỡng.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon giờ có 6 AWS account (prod, staging, dev, data, marketing, sandbox) trong một organization. Chị Lan hỏi Minh ba câu: "Tháng trước tiền lưu trữ ảnh sản phẩm là bao nhiêu? Team marketing có đang tiêu quá tay không? Bucket nào tốn nhất?"</p>
<p>Minh làm bốn việc. Một: quy định tag <code>Team</code> và <code>Project</code>, rồi <b>activate</b> hai tag này ở management account. Hai: mở <b>Cost Explorer</b>, lọc service S3, nhóm theo tag <code>Project</code> để trả lời câu đầu và xem forecast. Ba: tạo <b>cost budget</b> cho account marketing, cảnh báo ở 80% dự báo, kèm <b>budget action</b> áp SCP chặn tạo resource mới khi chạm 100%. Bốn: bật <b>Cost and Usage Report</b> ghi vào S3, dùng Athena truy vấn chi phí theo từng bucket (resource ID) để trả lời câu cuối.</p>
</div>

<h3>Chọn công cụ nào cho tình huống nào?</h3>
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Xem xu hướng, dự báo, tìm service/account tốn nhất bằng biểu đồ có sẵn</td><td>AWS Cost Explorer</td></tr>
<tr><td>Cảnh báo khi chi phí thực tế hoặc dự báo vượt ngưỡng</td><td>AWS Budgets</td></tr>
<tr><td>Tự động chặn/dừng khi vượt ngưỡng</td><td>AWS Budgets + budget actions</td></tr>
<tr><td>Dữ liệu chi tiết nhất, từng resource theo giờ, phân tích bằng SQL/BI</td><td>AWS Cost and Usage Report (+ Athena / Redshift / Amazon Quick)</td></tr>
<tr><td>Phân bổ chi phí theo dự án, phòng ban</td><td>Cost allocation tags (nhớ activate)</td></tr>
<tr><td>Một hóa đơn cho nhiều account, gộp mức dùng để hưởng giá bậc thang, chia sẻ RI/Savings Plans</td><td>Consolidated billing (AWS Organizations)</td></tr>
<tr><td>Khuyến nghị đổi kích cỡ instance/volume dựa trên metric</td><td>AWS Compute Optimizer</td></tr>
<tr><td>Phát hiện chi tiêu tăng bất thường mà không đặt ngưỡng</td><td>AWS Cost Anomaly Detection</td></tr></table>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li><b>"forecast" / "visualize spending trends"</b> → AWS Cost Explorer.</li>
<li><b>"alert when costs exceed" / "notify when forecasted spend"</b> → AWS Budgets. Thêm <b>"automatically stop/restrict"</b> → budget actions.</li>
<li><b>"most detailed" / "hourly, resource-level" / "query with Athena"</b> → AWS Cost and Usage Report.</li>
<li><b>"track costs by department/project"</b> → cost allocation tags; nếu "tag không hiện trong báo cáo" → chưa activate.</li>
<li><b>"single bill" / "volume discounts across accounts" / "share Reserved Instances"</b> → consolidated billing của AWS Organizations.</li>
<li><b>"under-utilized Reserved Instances"</b> → RI utilization budget hoặc báo cáo RI utilization trong Cost Explorer.</li>
<li>Cost Explorer và Budgets <b>không</b> tự giảm chi phí; chúng cho bạn thấy và cảnh báo. Việc giảm đến từ thay đổi kiến trúc ở các bài sau.</li>
</ul></div>
`,
    summary: [
      "Tối ưu chi phí = đúng dịch vụ, đúng kích cỡ, đúng mô hình giá, có đo lường; phương án rẻ hơn nhưng vi phạm yêu cầu là sai.",
      "Cost allocation tags (user-defined và AWS-generated) phải được activate ở Billing console của management account thì mới hiện trong Cost Explorer và báo cáo.",
      "Consolidated billing (AWS Organizations): một hóa đơn, gộp mức dùng để hưởng volume discount, chia sẻ RI/Savings Plans, không thêm phí.",
      "Cost Explorer: biểu đồ 13 tháng quá khứ, dự báo 18 tháng, khuyến nghị RI; giao diện miễn phí.",
      "AWS Budgets: cost, usage, RI/Savings Plans utilization và coverage; cảnh báo actual hoặc forecasted; budget actions áp IAM policy, SCP hoặc nhắm EC2/RDS.",
      "Cost and Usage Report: dữ liệu chi tiết nhất, ghi vào S3 theo giờ/ngày/tháng, phân tích bằng Athena, Redshift, Amazon Quick; nay nằm trong Data Exports (CUR 2.0).",
      "Compute Optimizer = right sizing theo metric; Trusted Advisor = check best practice; Cost Anomaly Detection = phát hiện bất thường bằng ML.",
    ],
    terms: [
      ["cost allocation tag", "tag đã được kích hoạt để phân bổ chi phí"],
      ["consolidated billing", "gộp hóa đơn nhiều account trong AWS Organizations"],
      ["management account", "account trả tiền và quản lý organization"],
      ["volume pricing discount", "giảm giá theo khối lượng dùng"],
      ["forecast", "dự báo chi phí tương lai"],
      ["budget action", "hành động tự động khi budget vượt ngưỡng"],
      ["utilization / coverage", "mức dùng hết cam kết / tỉ lệ được cam kết che phủ"],
      ["right sizing", "chọn kích cỡ resource vừa với tải thật"],
      ["line item", "một dòng chi tiết trong báo cáo chi phí"],
      ["cost anomaly", "chi tiêu bất thường so với thông lệ"],
    ],
  },
// ───────────────────────── 4-2 ─────────────────────────
  {
    id: "4-2",
    module: 4,
    title: "Lưu trữ object tiết kiệm: S3 storage classes, lifecycle và cách upload",
    mins: 28,
    goals: [
      "Hiểu Amazon S3 tính tiền theo những thành phần nào để biết phải tối ưu ở đâu",
      "Chọn đúng S3 storage class theo access pattern, thời gian lấy dữ liệu, thời gian lưu tối thiểu và kích thước object",
      "Thiết kế S3 Lifecycle (transition, expiration) và biết khi nào dùng S3 Intelligent-Tiering thay cho lifecycle",
      "Phân biệt ba lớp S3 Glacier, các kiểu retrieval và chi phí khi restore",
      "Dùng Requester Pays, multipart upload, gộp file nhỏ và S3 Transfer Acceleration đúng tình huống",
    ],
    html: `
<h3>Object, file, block: ba kiểu lưu trữ và chỗ đứng của S3</h3>
<p>Task 4.1 (Design cost-optimized storage solutions) bắt đầu bằng một lựa chọn rất cơ bản: dữ liệu này nên nằm trên kiểu lưu trữ nào?</p>
<table><tr><th>Kiểu</th><th>Dịch vụ</th><th>Truy cập</th><th>Trả tiền theo</th></tr>
<tr><td><b>Object</b></td><td>Amazon S3</td><td>Qua API/HTTP, từ bất kỳ đâu; không gắn (mount) như ổ đĩa</td><td>Dung lượng <b>thực dùng</b>, số request, lượng dữ liệu lấy ra</td></tr>
<tr><td><b>File</b></td><td>Amazon EFS, Amazon FSx</td><td>Nhiều máy cùng mount qua NFS/SMB</td><td>EFS: dung lượng thực dùng; FSx: phần lớn theo dung lượng cấp phát</td></tr>
<tr><td><b>Block</b></td><td>Amazon EBS</td><td>Ổ đĩa gắn vào EC2 instance</td><td>Dung lượng <b>cấp phát</b> (provisioned), dù dùng hết hay chưa</td></tr></table>
<p>Với dữ liệu không cần hệ thống file hay ổ đĩa (ảnh, video, log, backup, data lake), S3 gần như luôn là đáp án rẻ nhất vì bạn không trả cho dung lượng trống và có nhiều storage class lạnh. Bài này đi sâu vào S3; bài 4-3 lo phần block, file, backup và hybrid.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Hãy coi S3 như một kho hàng nhiều tầng. Tầng trệt (S3 Standard) lấy hàng ngay nhưng thuê mặt bằng đắt. Càng xuống tầng hầm (Standard-IA, Glacier, Deep Archive) tiền thuê càng rẻ, nhưng mỗi lần lấy hàng phải trả phí, phải chờ lâu hơn, và đã gửi thì phải gửi đủ một thời gian tối thiểu. Tối ưu chi phí là đặt mỗi món hàng ở đúng tầng theo <b>tần suất lấy</b> của nó.</p>
</div>

<h3>Hóa đơn S3 gồm những gì?</h3>
<p>Muốn giảm tiền thì phải biết tiền đến từ đâu. S3 tính theo các thành phần chính:</p>
<ul>
<li><b>Storage</b>: dung lượng theo GB mỗi tháng, giá tùy storage class.</li>
<li><b>Requests và data retrieval</b>: mỗi request PUT, COPY, GET, LIST đều tính tiền; các lớp lạnh tính thêm phí theo GB khi lấy dữ liệu ra.</li>
<li><b>Data transfer</b>: dữ liệu đi từ S3 ra internet hoặc sang Region khác thì tính phí. Dữ liệu <b>đưa vào</b> S3 từ internet <b>không</b> tính phí transfer, và chuyển giữa các bucket trong <b>cùng Region</b> cũng không tính.</li>
<li><b>Management và replication</b>: phí cho các tính năng như Storage Class Analysis, S3 Inventory, replication, phí giám sát của Intelligent-Tiering.</li>
</ul>
<p>Hệ quả cho thiết kế: lớp rẻ về storage thường đắt về retrieval và request. Dữ liệu đọc nhiều mà đặt ở lớp lạnh có thể <b>đắt hơn</b> để ở S3 Standard.</p>

<h3>Các S3 storage class: bảng so sánh cần thuộc</h3>
<p>Mọi lớp đều có độ bền thiết kế 99.999999999% (11 số 9). Khác nhau ở giá lưu, phí lấy, số AZ, thời gian và kích thước tối thiểu bị tính tiền.</p>
<table><tr><th>Storage class</th><th>Dùng cho</th><th>Lấy dữ liệu</th><th>Lưu tối thiểu</th><th>Kích thước tính tiền tối thiểu</th></tr>
<tr><td><b>S3 Standard</b></td><td>Dữ liệu truy cập thường xuyên</td><td>Mili giây, không phí retrieval</td><td>Không</td><td>Không</td></tr>
<tr><td><b>S3 Intelligent-Tiering</b></td><td>Access pattern không biết trước hoặc thay đổi</td><td>Mili giây ở các tier mặc định, không phí retrieval</td><td>Không</td><td>Không (object dưới 128 KB không được tự chuyển tier)</td></tr>
<tr><td><b>S3 Standard-IA</b></td><td>Ít truy cập nhưng cần ngay khi dùng</td><td>Mili giây, phí retrieval theo GB</td><td>30 ngày</td><td>128 KB</td></tr>
<tr><td><b>S3 One Zone-IA</b></td><td>Ít truy cập, <b>tạo lại được</b> nếu mất</td><td>Mili giây, phí retrieval theo GB</td><td>30 ngày</td><td>128 KB</td></tr>
<tr><td><b>S3 Glacier Instant Retrieval</b></td><td>Lưu trữ dài hạn, truy cập khoảng mỗi quý một lần nhưng cần ngay</td><td>Mili giây, phí retrieval theo GB</td><td>90 ngày</td><td>128 KB</td></tr>
<tr><td><b>S3 Glacier Flexible Retrieval</b></td><td>Lưu trữ dài hạn, truy cập khoảng mỗi năm một lần</td><td>Vài phút đến vài giờ (phải restore)</td><td>90 ngày</td><td>Không</td></tr>
<tr><td><b>S3 Glacier Deep Archive</b></td><td>Lưu trữ dài hạn, truy cập dưới một lần mỗi năm; lớp rẻ nhất</td><td>Vài giờ (phải restore)</td><td>180 ngày</td><td>Không</td></tr></table>
<p><b>S3 One Zone-IA</b> chỉ lưu dữ liệu trong <b>một Availability Zone</b> nên rẻ hơn Standard-IA, đổi lại dữ liệu có thể mất nếu AZ đó bị phá hủy. Nó hợp với bản sao thứ hai của backup hoặc dữ liệu tái tạo được (thumbnail, file đã chuyển mã). Còn <b>S3 Express One Zone</b> là lớp một AZ dành cho hiệu năng rất cao, không phải lớp để tiết kiệm. Lớp cũ Reduced Redundancy không còn được khuyến nghị.</p>
<p>"Lưu tối thiểu" nghĩa là: xóa, ghi đè hoặc chuyển object đi <b>trước</b> thời hạn thì vẫn bị tính tiền cho phần thời gian còn lại. "Kích thước tối thiểu" nghĩa là object nhỏ hơn 128 KB vẫn bị tính như 128 KB.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Ba kiểu dữ liệu <b>không nên</b> đưa vào Standard-IA hay One Zone-IA dù "ít truy cập": (1) file tồn tại dưới 30 ngày, (2) hàng triệu file nhỏ dưới 128 KB, (3) dữ liệu thực ra vẫn bị đọc thường xuyên. Cả ba trường hợp đều khiến hóa đơn tăng thay vì giảm.</p>
</div>

<h3>Chọn theo access pattern: biết trước hay không biết trước?</h3>
<p><b>Storage access pattern</b> (kiểu truy cập) là câu hỏi quyết định. Có hai nhánh:</p>
<ul>
<li><b>Biết trước, ổn định</b> ("log được đọc trong 30 ngày đầu, sau đó hầu như không đọc"): dùng <b>S3 Lifecycle</b> chuyển lớp theo tuổi object.</li>
<li><b>Không biết trước hoặc thay đổi</b> ("một số file bỗng được truy cập lại, không đoán được"): dùng <b>S3 Intelligent-Tiering</b>.</li>
</ul>
<p>S3 Intelligent-Tiering tự theo dõi từng object và dời nó giữa các access tier: sau <b>30 ngày liên tiếp</b> không truy cập, object xuống Infrequent Access tier; sau <b>90 ngày</b> xuống Archive Instant Access tier; khi được truy cập lại thì quay về Frequent Access tier. Bạn có thể bật thêm hai tier tùy chọn không lấy ngay được: Archive Access (tối thiểu 90 ngày không truy cập) và Deep Archive Access (tối thiểu 180 ngày). Lớp này <b>không có phí retrieval</b>, nhưng có một khoản phí nhỏ <b>giám sát và tự động hóa tính theo số object</b>. Object dưới 128 KB không được giám sát và không được tự chuyển tier.</p>
<p>Nếu chưa biết pattern của dữ liệu đang ở S3 Standard, bật <b>Amazon S3 analytics – Storage Class Analysis</b>: tính năng này quan sát kiểu truy cập và gợi ý khi nào nên chuyển từ Standard sang Standard-IA (nó chỉ đưa khuyến nghị cho cặp Standard → Standard-IA).</p>

<h3>Ba lớp S3 Glacier và các kiểu retrieval</h3>
<p>Trong đề thi, <b>Amazon S3 Glacier</b> là nhóm ba storage class lưu trữ dài hạn của S3. Điểm phân biệt là <b>bạn chịu chờ được bao lâu</b>:</p>
<table><tr><th></th><th>Glacier Instant Retrieval</th><th>Glacier Flexible Retrieval</th><th>Glacier Deep Archive</th></tr>
<tr><td>Đọc object</td><td>Ngay (mili giây)</td><td>Phải <b>restore</b> trước</td><td>Phải <b>restore</b> trước</td></tr>
<tr><td>Expedited</td><td>–</td><td>Thường 1–5 phút (object dưới 250 MB)</td><td>Không có</td></tr>
<tr><td>Standard</td><td>–</td><td>Thường 3–5 giờ</td><td>Thường trong 12 giờ</td></tr>
<tr><td>Bulk</td><td>–</td><td>Thường 5–12 giờ, <b>miễn phí</b></td><td>Thường trong 48 giờ</td></tr></table>
<p>Khi restore một object đã archive, bạn trả tiền cho cả bản archive lẫn <b>bản sao tạm</b> (tính theo giá S3 Standard) trong số ngày bạn chọn. Mỗi object ở Glacier Flexible Retrieval còn cần thêm 40 KB metadata, nên archive hàng triệu file tí hon là cách tiêu tiền kém hiệu quả.</p>
<p>Lưu ý về tên gọi: dịch vụ <b>Amazon Glacier</b> đời đầu (lưu bằng vault, có API riêng) là dịch vụ tách biệt và <b>không còn nhận khách hàng mới</b>; AWS khuyến nghị dùng các lớp S3 Glacier trong S3. Object ở lớp S3 Glacier vẫn nằm trong bucket S3 của bạn và được quản lý bằng S3 API.</p>

<h3>S3 Lifecycle: tự chuyển lớp và tự xóa</h3>
<p><b>S3 Lifecycle configuration</b> là tập rule áp lên cả bucket hoặc một nhóm object (lọc theo prefix, tag). Có hai loại action:</p>
<ul>
<li><b>Transition actions</b>: chuyển object sang lớp rẻ hơn khi đủ tuổi, ví dụ sang Standard-IA sau 30 ngày, sang Glacier Flexible Retrieval sau một năm.</li>
<li><b>Expiration actions</b>: hết hạn thì S3 xóa hộ bạn, ví dụ xóa log sau 400 ngày.</li>
</ul>
<div class="flow"><span>S3 Standard (0–30 ngày)</span><span>Standard-IA (30–90 ngày)</span><span>Glacier Flexible Retrieval (90–365 ngày)</span><span>Glacier Deep Archive (đến hết hạn lưu)</span><span>Expire (xóa)</span></div>
<p>Những điểm đề thi hay khai thác:</p>
<ul>
<li>Lifecycle đi theo mô hình <b>waterfall</b>: chỉ chuyển từ lớp "nóng" xuống lớp "lạnh" hơn, không tự chuyển ngược lên.</li>
<li>Mặc định lifecycle <b>không chuyển object nhỏ hơn 128 KB</b> sang bất kỳ lớp nào; và mỗi object được chuyển phát sinh một transition request, nên chuyển vô số file nhỏ là lỗ.</li>
<li>Với bucket bật <b>versioning</b>, các phiên bản cũ (noncurrent versions) vẫn tính tiền lưu trữ. Hãy thêm rule chuyển lớp hoặc expire cho noncurrent versions.</li>
<li>Thêm rule <b>AbortIncompleteMultipartUpload</b> để dọn các multipart upload dang dở (xem phần upload bên dưới).</li>
<li>Rule áp cho cả object đang có lẫn object thêm sau này.</li>
</ul>
<p><b>Data lifecycle</b> (vòng đời dữ liệu) vì vậy là bài toán ghép ba con số trong đề: dữ liệu được đọc nhiều trong bao lâu, phải giữ bao lâu (retention), và khi cần lại thì chịu chờ được bao lâu.</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon lưu ba loại dữ liệu trên S3. <b>Ảnh sản phẩm</b>: ảnh bánh theo mùa có lúc hot lại, không đoán được, nên Minh để ở <b>S3 Intelligent-Tiering</b>. <b>Hóa đơn điện tử PDF</b>: khách hay tải lại trong 30 ngày đầu, sau đó hiếm khi, nhưng kế toán thỉnh thoảng cần xem ngay; luật yêu cầu giữ 10 năm. Minh đặt lifecycle: Standard → Standard-IA sau 30 ngày → <b>Glacier Instant Retrieval</b> sau 90 ngày → expire sau 10 năm. <b>Log ứng dụng</b>: chỉ dùng khi có kiểm toán, chờ một ngày cũng được, nên sau 30 ngày chuyển thẳng xuống <b>Glacier Deep Archive</b>. Vì log là hàng triệu file vài KB, Minh cho ứng dụng <b>gộp log theo giờ thành một file nén</b> trước khi upload để giảm số request và tránh phí cho object nhỏ.</p>
</div>

<h3>Requester Pays: để người tải trả tiền</h3>
<p>Mặc định chủ bucket trả mọi chi phí. Bật <b>Requester Pays</b> thì <b>người gửi request trả phí request và phí tải dữ liệu</b>; chủ bucket vẫn luôn trả phí lưu trữ. Vì phải biết tính tiền cho ai, bucket Requester Pays <b>không cho truy cập ẩn danh</b>: người tải phải xác thực bằng một AWS account.</p>
<p>Tình huống điển hình: một viện nghiên cứu chia sẻ bộ dữ liệu hàng trăm TB cho nhiều đối tác và không muốn gánh phí data transfer mỗi khi đối tác tải về.</p>

<h3>Chiến lược upload: gộp lô, multipart và Transfer Acceleration</h3>
<ul>
<li><b>Batch upload so với upload từng file</b>: mỗi PUT là một request tính tiền. Hàng triệu file nhỏ upload riêng lẻ nghĩa là hàng triệu request, cộng thêm phí object tối thiểu và metadata ở các lớp lạnh. Khi nghiệp vụ cho phép, hãy <b>gộp nhiều file nhỏ thành ít file lớn</b> (nén, đóng gói theo giờ/ngày) rồi mới upload.</li>
<li><b>Multipart upload</b>: một PUT đơn tải được object tối đa 5 GB; AWS khuyến nghị dùng multipart cho object từ <b>100 MB</b> trở lên. Các part tải song song, part nào lỗi chỉ gửi lại part đó, rất hợp với đường truyền chập chờn. Multipart hỗ trợ object tới 50 TB.</li>
<li><b>Dọn multipart dang dở</b>: part đã tải của một upload chưa hoàn tất vẫn bị <b>tính tiền lưu trữ</b> cho tới khi bạn complete hoặc abort. Dùng lifecycle action AbortIncompleteMultipartUpload để tự xóa sau vài ngày.</li>
<li><b>S3 Transfer Acceleration</b>: tăng tốc upload đường dài bằng cách đưa dữ liệu vào edge location của Amazon CloudFront rồi đi trên mạng AWS về bucket. Tính năng này <b>tính thêm phí</b>, nên chỉ đáng dùng khi người dùng ở xa Region của bucket và tốc độ là yêu cầu; nó không phải lựa chọn "rẻ nhất".</li>
</ul>

<h3>Bảng chọn nhanh</h3>
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Truy cập thường xuyên, độ trễ thấp</td><td>S3 Standard</td></tr>
<tr><td>Access pattern không đoán được, không muốn vận hành</td><td>S3 Intelligent-Tiering</td></tr>
<tr><td>Ít truy cập, cần ngay, phải chịu được mất một AZ</td><td>S3 Standard-IA</td></tr>
<tr><td>Ít truy cập, cần ngay, dữ liệu tái tạo được</td><td>S3 One Zone-IA</td></tr>
<tr><td>Archive nhưng thỉnh thoảng cần trong mili giây</td><td>S3 Glacier Instant Retrieval</td></tr>
<tr><td>Archive, chờ được vài phút đến vài giờ</td><td>S3 Glacier Flexible Retrieval</td></tr>
<tr><td>Giữ 7–10 năm cho tuân thủ, chờ được 12–48 giờ, rẻ nhất</td><td>S3 Glacier Deep Archive</td></tr>
<tr><td>Tự chuyển lớp và tự xóa theo tuổi</td><td>S3 Lifecycle configuration</td></tr>
<tr><td>Người tải dữ liệu phải trả phí tải</td><td>Requester Pays</td></tr>
<tr><td>File rất lớn, mạng không ổn định</td><td>Multipart upload (+ rule dọn upload dang dở)</td></tr></table>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li><b>"unknown / unpredictable / changing access patterns"</b> → S3 Intelligent-Tiering.</li>
<li><b>"infrequently accessed" + "immediate / millisecond access"</b> → Standard-IA (hoặc Glacier Instant Retrieval nếu là archive đọc khoảng mỗi quý một lần).</li>
<li><b>"can be re-created" / "reproducible" + infrequent</b> → One Zone-IA.</li>
<li><b>"retain for 7 years" + "retrieved within 12 hours (hoặc 48 hours)" + "lowest cost"</b> → Glacier Deep Archive.</li>
<li><b>"retrieval within minutes"</b> từ archive → Glacier Flexible Retrieval với Expedited retrieval.</li>
<li><b>"automatically move/delete objects after N days"</b> → S3 Lifecycle. Đừng chọn Lambda chạy theo lịch khi lifecycle làm được.</li>
<li><b>"objects are deleted after a week"</b> hoặc <b>"millions of small objects"</b> → ở lại S3 Standard; các lớp IA sẽ đắt hơn vì minimum duration và minimum size.</li>
<li><b>"storage costs keep growing in a versioned bucket"</b> → lifecycle cho noncurrent versions; <b>"incomplete multipart uploads"</b> → AbortIncompleteMultipartUpload.</li>
<li><b>"data consumers should pay for downloads"</b> → Requester Pays.</li>
</ul></div>
`,
    summary: [
      "S3 tính tiền theo storage, requests và retrieval, data transfer ra, và các tính năng quản lý; đưa dữ liệu vào từ internet không tính phí transfer.",
      "Standard-IA và One Zone-IA: lưu tối thiểu 30 ngày, tính tối thiểu 128 KB, có phí retrieval; One Zone-IA chỉ một AZ nên chỉ hợp với dữ liệu tái tạo được.",
      "Glacier Instant Retrieval (mili giây, 90 ngày), Flexible Retrieval (phút đến giờ, 90 ngày), Deep Archive (12–48 giờ, 180 ngày, rẻ nhất).",
      "Access pattern biết trước → S3 Lifecycle; không biết trước → S3 Intelligent-Tiering (không phí retrieval, có phí giám sát theo object, bỏ qua object dưới 128 KB).",
      "Lifecycle gồm transition và expiration, đi theo waterfall; nhớ rule cho noncurrent versions và AbortIncompleteMultipartUpload.",
      "Requester Pays: người tải trả phí request và tải về, chủ bucket vẫn trả phí lưu trữ, không cho truy cập ẩn danh.",
      "Gộp file nhỏ trước khi upload để giảm request; multipart cho object từ 100 MB; Transfer Acceleration nhanh hơn nhưng tốn thêm tiền.",
    ],
    terms: [
      ["storage class", "lớp lưu trữ của S3, khác nhau về giá lưu và phí lấy"],
      ["access pattern", "kiểu/tần suất truy cập dữ liệu"],
      ["infrequent access", "ít truy cập nhưng cần ngay khi dùng"],
      ["minimum storage duration", "thời gian lưu tối thiểu bị tính tiền"],
      ["retrieval fee", "phí tính theo GB khi lấy dữ liệu ra"],
      ["lifecycle rule", "quy tắc tự chuyển lớp hoặc xóa theo tuổi object"],
      ["transition / expiration", "chuyển lớp / hết hạn và bị xóa"],
      ["noncurrent version", "phiên bản cũ của object trong bucket bật versioning"],
      ["restore", "khôi phục tạm object đã archive để đọc được"],
      ["Requester Pays", "người gửi request trả phí request và tải về"],
      ["multipart upload", "tải object lớn theo từng phần song song"],
      ["cold tiering", "đưa dữ liệu ít dùng xuống lớp lưu trữ lạnh, rẻ hơn"],
    ],
  },
// ───────────────────────── 4-3 ─────────────────────────
  {
    id: "4-3",
    module: 4,
    title: "Block, file, backup và hybrid: EBS, EFS, FSx, AWS Backup và chuyển dữ liệu lên AWS",
    mins: 30,
    goals: [
      "Chọn dịch vụ lưu trữ rẻ nhất mà vẫn đáp ứng workload: S3, EBS, EFS hay FSx",
      "Chọn đúng loại EBS volume (SSD so với HDD), định cỡ volume và quản lý snapshot tiết kiệm",
      "Dùng storage class và lifecycle của EFS, các tùy chọn giá rẻ của FSx, và biết khi nào cần storage auto scaling",
      "Thiết kế backup và archive với AWS Backup, snapshot và các lớp lạnh",
      "Chọn giữa Storage Gateway, DataSync, Transfer Family và thiết bị Snow để chuyển dữ liệu với chi phí thấp nhất",
    ],
    html: `
<h3>Chọn dịch vụ lưu trữ theo workload</h3>
<p>Bài 4-2 đã nói về object storage. Câu hỏi đầu tiên của mọi đề storage vẫn là: workload này <b>cần kiểu truy cập nào</b>? Chỉ khi object storage không đáp ứng được thì mới trả tiền cho file hoặc block.</p>
<table><tr><th>Nhu cầu</th><th>Dịch vụ</th><th>Ghi chú chi phí</th></tr>
<tr><td>Ảnh, video, log, backup, data lake, website tĩnh</td><td><b>Amazon S3</b></td><td>Rẻ nhất theo GB, trả theo dung lượng thực dùng</td></tr>
<tr><td>Ổ đĩa cho một EC2 instance (boot, database tự cài)</td><td><b>Amazon EBS</b></td><td>Trả theo dung lượng <b>cấp phát</b>; nằm trong một AZ</td></tr>
<tr><td>Thư mục dùng chung cho nhiều máy Linux (NFS), container, Lambda</td><td><b>Amazon EFS</b></td><td>Tự co giãn, trả theo dung lượng thực dùng; giá mỗi GB cao hơn S3 và EBS</td></tr>
<tr><td>File share Windows (SMB, Active Directory)</td><td><b>Amazon FSx for Windows File Server</b></td><td>Có lựa chọn HDD và Data Deduplication</td></tr>
<tr><td>HPC, machine learning cần file system song song</td><td><b>Amazon FSx for Lustre</b></td><td>Kiểu scratch cho xử lý ngắn hạn; nối được với S3</td></tr>
<tr><td>Chuyển NAS NetApp hoặc ZFS lên cloud, cần NFS/SMB/iSCSI</td><td><b>FSx for NetApp ONTAP / FSx for OpenZFS</b></td><td>ONTAP có tầng giá rẻ tự nhận dữ liệu lạnh</td></tr></table>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>EBS giống thuê một két sắt cỡ cố định: thuê 500 GB thì trả 500 GB dù mới để vào 50 GB. EFS giống túi co giãn: bỏ vào bao nhiêu trả bấy nhiêu, nhưng giá mỗi GB cao hơn. S3 là kho hàng rẻ nhất nhưng không gắn được như ổ đĩa. Tiết kiệm nghĩa là không để dữ liệu "sang chảnh" hơn mức nó cần.</p>
</div>

<h3>Các loại EBS volume: SSD cho IOPS, HDD cho throughput</h3>
<p>EBS có hai họ. <b>SSD</b> tối ưu cho workload giao dịch, đọc ghi nhỏ và thường xuyên, thước đo chính là <b>IOPS</b>. <b>HDD</b> tối ưu cho workload đọc ghi tuần tự khối lớn, thước đo chính là <b>throughput</b> (MiB/s).</p>
<table><tr><th>Loại</th><th>Họ</th><th>Dùng khi</th><th>Điểm cần nhớ</th></tr>
<tr><td><b>gp3</b></td><td>General Purpose SSD</td><td>Mặc định cho hầu hết workload: boot volume, web, database vừa</td><td>Luôn có sẵn 3,000 IOPS và 125 MiB/s; mua thêm IOPS/throughput <b>độc lập với dung lượng</b>; giá mỗi GiB thấp hơn gp2 20%</td></tr>
<tr><td><b>gp2</b></td><td>General Purpose SSD (đời trước)</td><td>Hệ thống cũ</td><td>IOPS phụ thuộc dung lượng (3 IOPS mỗi GiB); muốn nhanh hơn phải mua thêm GiB</td></tr>
<tr><td><b>io2 / io1</b></td><td>Provisioned IOPS SSD</td><td>Database quan trọng cần IOPS rất cao và ổn định</td><td>Đắt nhất; là họ duy nhất hỗ trợ Multi-Attach</td></tr>
<tr><td><b>st1</b></td><td>Throughput Optimized HDD</td><td>Big data, data warehouse, xử lý log: đọc tuần tự, truy cập thường xuyên</td><td>Rẻ hơn SSD; không làm boot volume được</td></tr>
<tr><td><b>sc1</b></td><td>Cold HDD</td><td>Dữ liệu ít truy cập, cần <b>giá lưu thấp nhất</b> mà vẫn là block storage</td><td>Rẻ nhất trong EBS; không làm boot volume được</td></tr></table>
<p>Hai volume HDD có dung lượng từ 125 GiB đến 16 TiB. AWS còn có <b>Adaptive Volumes</b> (gp3a, io2a): volume SSD chỉ tính tiền theo dữ liệu thực lưu thay vì toàn bộ dung lượng cấp phát, hợp với volume lớn có nhiều chỗ trống hoặc khó đoán mức tăng.</p>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Hai bẫy kinh điển. Một: đề cần 10,000 IOPS cho volume 500 GiB. Với gp2 bạn phải tăng dung lượng lên hàng nghìn GiB để có IOPS đó; với <b>gp3</b> chỉ cần mua thêm IOPS, nên gp3 rẻ hơn, và thường cũng rẻ hơn io2. Hai: đề cần "lowest cost" cho workload <b>random I/O</b> hoặc cho <b>boot volume</b> mà đáp án đưa st1/sc1: sai, HDD chỉ hợp với đọc ghi tuần tự và không boot được.</p>
</div>

<h3>Định cỡ volume và tiết kiệm với snapshot</h3>
<p>Vì EBS tính theo dung lượng cấp phát, "determining the correct storage size" nghĩa là cấp vừa đủ rồi tăng dần:</p>
<ul>
<li><b>Elastic Volumes</b>: tăng dung lượng, đổi loại volume (ví dụ gp2 sang gp3), chỉnh IOPS/throughput <b>mà không cần tháo volume hay khởi động lại instance</b>. Chỉ <b>tăng</b> được dung lượng, <b>không giảm</b> được; muốn nhỏ hơn phải tạo volume mới và chép dữ liệu sang. Vì vậy đừng cấp dư "cho chắc".</li>
<li><b>AWS Compute Optimizer</b> đưa khuyến nghị cho EBS volume dựa trên metric sử dụng (bài 4-1).</li>
<li>Volume <b>không gắn vào instance nào</b> vẫn tính tiền. Nếu cần giữ dữ liệu, hãy snapshot rồi xóa volume.</li>
<li><b>EBS snapshot</b> ở standard tier là <b>incremental</b>: chỉ lưu các block thay đổi so với snapshot gần nhất, nên snapshot thường xuyên không nhân dung lượng lên nhiều lần.</li>
<li><b>Amazon EBS Snapshots Archive</b>: tầng lưu trữ rẻ hơn tới 75% cho snapshot hiếm khi dùng, dự định giữ từ 90 ngày trở lên. Khi archive, snapshot được chuyển thành <b>full snapshot</b>, nên chỉ đáng với snapshot giữ lâu như cuối tháng, cuối năm, cuối dự án.</li>
<li>Dùng <b>Amazon Data Lifecycle Manager</b> hoặc AWS Backup để tự tạo và tự xóa snapshot theo lịch, tránh snapshot tồn đọng vô hạn.</li>
</ul>

<h3>Amazon EFS: trả theo mức dùng, có lớp lạnh và One Zone</h3>
<p>EFS <b>tự lớn lên và co lại</b> khi bạn thêm, xóa file, nên không phải cấp phát hay đoán dung lượng; bạn chỉ trả cho phần đang dùng. Ba lựa chọn ảnh hưởng tới chi phí:</p>
<ul>
<li><b>Storage classes</b>: <b>EFS Standard</b> cho file truy cập thường xuyên; <b>EFS Infrequent Access (IA)</b> cho dữ liệu chỉ truy cập vài lần mỗi quý; <b>EFS Archive</b> cho dữ liệu truy cập vài lần mỗi năm hoặc ít hơn. IA và Archive rẻ hơn về lưu trữ nhưng tính <b>phí khi đọc</b>.</li>
<li><b>Lifecycle management</b>: tự chuyển file không được truy cập xuống IA rồi Archive theo policy (ví dụ sang IA sau 30 ngày liên tiếp không truy cập; mặc định sang Archive sau 90 ngày). Mặc định file <b>không</b> tự quay về Standard khi được đọc lại, trừ khi bạn bật policy chuyển về. EFS Archive chỉ dùng được với file system ở chế độ Elastic throughput.</li>
<li><b>One Zone file system</b>: lưu dữ liệu trong một AZ thay vì nhiều AZ như loại Regional; đây là lựa chọn cho dữ liệu <b>không cần</b> độ bền và độ sẵn sàng cao nhất (dev/test, dữ liệu tái tạo được), vì nó không chịu được việc mất AZ.</li>
</ul>

<h3>Amazon FSx: bốn hương vị và các tùy chọn giá rẻ</h3>
<ul>
<li><b>FSx for Windows File Server</b>: file share SMB được quản lý, tích hợp Microsoft Active Directory. Tiết kiệm bằng <b>HDD storage</b> (cho home directory, share phòng ban, hệ thống quản lý nội dung) thay vì SSD, bật <b>Data Deduplication</b>, và chọn Single-AZ cho workload không cần HA.</li>
<li><b>FSx for Lustre</b>: file system song song cho HPC và machine learning. Kiểu <b>scratch</b> dành cho lưu tạm và xử lý ngắn hạn (dữ liệu không được nhân bản); kiểu <b>persistent</b> cho lưu lâu dài. Đừng trả cho persistent khi job chỉ cần chỗ chứa tạm. Nối với S3 bucket để dữ liệu được nạp dần (lazy load) khi job cần.</li>
<li><b>FSx for NetApp ONTAP</b>: hỗ trợ NFS, SMB và iSCSI; có tầng giá rẻ mà dữ liệu lạnh được tự động chuyển xuống, kèm deduplication và nén.</li>
<li><b>FSx for OpenZFS</b>: NFS cho workload đang chạy trên ZFS hoặc file server Linux; có nén dữ liệu.</li>
</ul>

<h3>Khi nào cần storage auto scaling?</h3>
<table><tr><th>Dịch vụ</th><th>Dung lượng tăng thế nào?</th></tr>
<tr><td>Amazon S3, Amazon EFS</td><td>Tự co giãn; không có gì để cấu hình</td></tr>
<tr><td>Amazon EBS</td><td>Không tự tăng. Bạn tăng bằng Elastic Volumes (thủ công hoặc tự viết tự động hóa), hoặc dùng Adaptive Volumes để trả theo mức dùng</td></tr>
<tr><td>Amazon RDS</td><td>Bật <b>storage autoscaling</b> và đặt <b>maximum storage threshold</b></td></tr>
<tr><td>Amazon FSx for Windows File Server</td><td>Tăng dung lượng được khi đang chạy, nhưng do bạn chủ động yêu cầu</td></tr></table>
<p>Với RDS storage autoscaling, RDS tự tăng dung lượng khi dung lượng trống còn từ 10% trở xuống và tình trạng đó kéo dài ít nhất 5 phút, cho tới ngưỡng tối đa bạn đặt. Autoscaling <b>không bao giờ giảm</b> dung lượng. Dùng nó khi tải <b>khó đoán và đang tăng</b>: bạn khởi đầu với dung lượng nhỏ thay vì cấp dư từ đầu, và không bị downtime vì đầy đĩa.</p>

<h3>Backup và archive: đủ an toàn với giá thấp nhất</h3>
<p>Chiến lược backup là cân giữa <b>tần suất</b> (mất tối đa bao nhiêu dữ liệu), <b>thời gian giữ</b> (retention) và <b>tốc độ khôi phục</b>. Backup dày hơn và giữ lâu hơn thì an toàn hơn nhưng tốn hơn.</p>
<p><b>AWS Backup</b> là dịch vụ được quản lý để <b>tập trung và tự động hóa</b> backup cho nhiều dịch vụ (EBS, EC2, RDS, Aurora, DynamoDB, EFS, FSx, S3, Storage Gateway…):</p>
<ul>
<li><b>Backup plan</b> định nghĩa lịch và thời gian giữ; gán resource theo <b>tag</b>.</li>
<li><b>Lifecycle</b>: tự chuyển backup từ warm storage sang <b>cold storage</b> giá thấp theo lịch (với các loại resource hỗ trợ), rồi tự xóa khi hết hạn.</li>
<li>Backup <b>incremental</b> cho các loại resource hỗ trợ: sau bản đầy đủ đầu tiên, chỉ phần thay đổi được lưu.</li>
<li><b>Cross-Region</b> và <b>cross-account backup</b> (với AWS Organizations) cho yêu cầu DR và tuân thủ; <b>AWS Backup Vault Lock</b> chống xóa hoặc sửa thời gian giữ (mô hình WORM).</li>
</ul>
<p>Cách chọn nhanh: cần <b>một nơi quản lý chính sách backup cho nhiều dịch vụ, nhiều account</b> → AWS Backup. Chỉ cần lịch snapshot cho EBS → Amazon Data Lifecycle Manager cũng đủ. Dữ liệu là file/object cần <b>giữ nhiều năm, hiếm khi đọc</b> → archive vào S3 Glacier Flexible Retrieval hoặc Deep Archive (bài 4-2). Đang dùng phần mềm backup ra băng từ → Tape Gateway.</p>

<h3>Hybrid storage: Storage Gateway, DataSync, Transfer Family</h3>
<p>Ba dịch vụ này hay bị nhầm vì đều "nối on-premises với AWS storage". Phân biệt bằng mục đích:</p>
<table><tr><th>Dịch vụ</th><th>Bản chất</th><th>Từ khóa trong đề</th></tr>
<tr><td><b>AWS Storage Gateway</b></td><td>Cổng đặt tại on-premises để ứng dụng tại chỗ <b>dùng tiếp</b> cloud storage qua giao thức quen thuộc, lâu dài</td><td>"on-premises applications need low-latency access", "extend storage to the cloud", "replace tape backups"</td></tr>
<tr><td><b>AWS DataSync</b></td><td>Dịch vụ <b>chuyển dữ liệu online</b> tốc độ cao giữa on-premises (NFS, SMB, HDFS, object storage) và S3, EFS, FSx; hoặc giữa các dịch vụ AWS</td><td>"migrate", "one-time or scheduled transfer", "replicate file data", "preserve metadata"</td></tr>
<tr><td><b>AWS Transfer Family</b></td><td>Endpoint <b>SFTP, FTPS, FTP, AS2</b> được quản lý, ghi thẳng vào S3 hoặc EFS</td><td>"partners upload via SFTP", "keep existing FTP clients", "no servers to manage"</td></tr></table>
<p><b>Storage Gateway</b> có ba kiểu giao diện: file, volume và tape.</p>
<ul>
<li><b>Amazon S3 File Gateway</b>: chia sẻ file NFS/SMB tại chỗ, dữ liệu lưu thành object trong S3, dữ liệu dùng gần đây được cache trên gateway. Sau đó áp lifecycle của S3 để đẩy xuống lớp lạnh.</li>
<li><b>Volume Gateway</b>: cấp volume block qua iSCSI. <b>Cached mode</b>: dữ liệu chính nằm trên S3, tại chỗ chỉ giữ cache (giảm storage on-premises). <b>Stored mode</b>: dữ liệu chính nằm tại chỗ, sao lưu bất đồng bộ lên AWS. Snapshot của volume được lưu thành EBS snapshot.</li>
<li><b>Tape Gateway</b>: giả lập thư viện băng từ (VTL) qua iSCSI cho phần mềm backup sẵn có; băng ảo lưu trong S3 và archive được xuống S3 Glacier hoặc S3 Glacier Deep Archive.</li>
</ul>
<p>(Amazon FSx File Gateway không còn nhận khách hàng mới, nên đừng thiết kế mới dựa trên nó.)</p>
<p><b>DataSync</b> cần cài một agent khi nguồn là storage on-premises, có sẵn mã hóa và kiểm tra toàn vẹn dữ liệu, chạy theo lịch (hằng giờ, hằng ngày, hằng tuần) và có <b>giới hạn băng thông</b> để không chiếm hết đường truyền trong giờ làm việc. Nó ghi được thẳng vào các lớp lạnh như S3 Glacier Flexible Retrieval hay Deep Archive.</p>

<h3>Chuyển dữ liệu lên AWS với chi phí thấp nhất</h3>
<p>Đề thường cho ba con số: <b>khối lượng dữ liệu</b>, <b>băng thông sẵn có</b> và <b>thời hạn</b>. Cách nghĩ:</p>
<div class="flow"><span>Tính thời gian truyền = dữ liệu ÷ băng thông khả dụng</span><span>Kịp thời hạn? → chuyển online (internet/VPN, DataSync)</span><span>Đã có sẵn Direct Connect? → dùng luôn</span><span>Không kịp hoặc băng thông quá hẹp → thiết bị offline</span></div>
<ul>
<li><b>Online qua internet hoặc VPN đang có</b> thường là rẻ nhất khi kịp thời hạn: đưa dữ liệu vào AWS không tính phí data transfer, bạn chỉ trả cho công cụ (ví dụ DataSync tính theo lượng dữ liệu chuyển). Upload thẳng bằng AWS CLI hay SDK thì không tốn phí dịch vụ nào, hợp với lượng dữ liệu nhỏ.</li>
<li><b>AWS Direct Connect</b> cho đường truyền riêng ổn định, nhưng lắp mới mất thời gian và có phí port hours tính cả khi không có dữ liệu chạy qua. Đừng chọn nó chỉ cho một lần migrate; hãy chọn khi đề nói đã có sẵn hoặc cần kết nối riêng lâu dài.</li>
<li><b>Thiết bị offline AWS Snow Family</b>: khi dữ liệu hàng chục đến hàng trăm TB mà băng thông hẹp, chép vào thiết bị rồi gửi về AWS sẽ nhanh và rẻ hơn. Hiện dòng này là <b>AWS Snowball Edge</b> (bản Storage Optimized khoảng 210 TB mỗi thiết bị); AWS đã ngừng nhận <b>khách hàng mới</b> cho Snowball Edge và gợi ý DataSync cho chuyển online hoặc AWS Data Transfer Terminal cho chuyển vật lý. Đề thi SAA-C03 vẫn có thể dùng tên Snow Family/Snowball cho tình huống "dữ liệu lớn, mạng yếu".</li>
<li>Chọn đúng dịch vụ đích ngay từ đầu (ví dụ archive thẳng vào Glacier Deep Archive) để khỏi trả tiền chuyển lớp lần nữa.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon đóng phòng máy cũ ở Hà Nội. Minh xử lý từng khối dữ liệu: <b>40 TB file thiết kế</b> trên NAS (NFS) cần chuyển trong ba tuần qua đường truyền 500 Mbps: Minh tính ra kịp, nên dùng <b>DataSync</b> chạy ban đêm kèm giới hạn băng thông ban ngày, đích là S3. <b>Phần mềm backup băng từ</b> của kế toán: thay tủ băng bằng <b>Tape Gateway</b>, băng ảo archive xuống S3 Glacier Deep Archive. <b>Nhà cung cấp bột</b> vẫn gửi file đối soát qua SFTP: Minh dựng <b>Transfer Family</b> ghi vào S3, khỏi nuôi máy chủ SFTP. Trên AWS, các EC2 chuyển từ gp2 sang <b>gp3</b>, thư mục dùng chung của ứng dụng đặt trên <b>EFS</b> có lifecycle sang IA, và mọi thứ được sao lưu bằng một <b>AWS Backup plan</b> gán theo tag, chuyển bản cũ sang cold storage.</p>
</div>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li><b>"shared file storage" + Linux/NFS/POSIX + nhiều AZ</b> → Amazon EFS. <b>Windows/SMB/Active Directory</b> → FSx for Windows File Server. <b>HPC/Lustre</b> → FSx for Lustre.</li>
<li><b>"general purpose" + "lowest cost" + cần IOPS độc lập với dung lượng</b> → gp3.</li>
<li><b>"sequential", "throughput-intensive", "log processing/big data", "frequently accessed"</b> → st1. <b>"infrequently accessed" + block + "lowest cost"</b> → sc1.</li>
<li><b>"files not accessed for N days" trên file system dùng chung</b> → EFS lifecycle management sang IA/Archive.</li>
<li><b>"database storage grows unpredictably", "avoid running out of space"</b> → RDS storage autoscaling với maximum storage threshold.</li>
<li><b>"centralized backup across services/accounts", "backup policy", "compliance"</b> → AWS Backup.</li>
<li><b>"replace physical tapes without changing backup software"</b> → Tape Gateway. <b>"on-premises apps access S3 as a file share"</b> → S3 File Gateway.</li>
<li><b>"migrate NFS/SMB data online, scheduled, verify integrity"</b> → DataSync. <b>"SFTP/FTPS partners"</b> → Transfer Family.</li>
<li><b>"hundreds of TB" + "limited bandwidth" + thời hạn ngắn</b> → thiết bị Snow (Snowball Edge).</li>
</ul></div>
`,
    summary: [
      "Chọn kiểu lưu trữ theo cách truy cập: S3 (object, rẻ nhất), EBS (block cho một instance, trả theo dung lượng cấp phát), EFS/FSx (file dùng chung).",
      "gp3 là mặc định tiết kiệm: sẵn 3,000 IOPS và 125 MiB/s, mua thêm hiệu năng độc lập với dung lượng; st1/sc1 rẻ hơn nhưng chỉ cho đọc ghi tuần tự và không boot được.",
      "EBS chỉ tăng được dung lượng, không giảm được; snapshot là incremental; EBS Snapshots Archive rẻ hơn tới 75% cho snapshot giữ từ 90 ngày.",
      "EFS tự co giãn; tiết kiệm bằng lifecycle sang IA/Archive, One Zone cho dữ liệu không cần nhiều AZ. FSx tiết kiệm bằng HDD, Data Deduplication, tầng lạnh của ONTAP; Lustre scratch cho xử lý ngắn hạn.",
      "Storage auto scaling: S3/EFS tự co giãn, EBS thì không; RDS storage autoscaling tăng khi còn ≤10% trống trong ít nhất 5 phút và không bao giờ giảm.",
      "AWS Backup tập trung chính sách backup nhiều dịch vụ, nhiều account, có lifecycle sang cold storage, cross-Region/cross-account và Vault Lock.",
      "Storage Gateway = dùng cloud storage từ on-premises lâu dài; DataSync = chuyển dữ liệu online; Transfer Family = SFTP/FTPS/FTP/AS2; thiết bị Snow = offline khi dữ liệu lớn mà mạng hẹp.",
    ],
    terms: [
      ["provisioned capacity", "dung lượng cấp phát, trả tiền dù chưa dùng hết"],
      ["IOPS / throughput", "số thao tác đọc ghi mỗi giây / lượng dữ liệu mỗi giây"],
      ["General Purpose SSD (gp3)", "volume SSD đa dụng, mặc định nên chọn"],
      ["Throughput Optimized HDD (st1)", "volume HDD cho đọc ghi tuần tự, truy cập thường xuyên"],
      ["Cold HDD (sc1)", "volume HDD rẻ nhất cho dữ liệu ít truy cập"],
      ["Elastic Volumes", "tăng dung lượng, đổi loại volume khi đang chạy"],
      ["incremental snapshot", "snapshot chỉ lưu phần thay đổi"],
      ["storage autoscaling", "tự tăng dung lượng lưu trữ khi sắp đầy"],
      ["backup plan", "chính sách backup: lịch, thời gian giữ, lifecycle"],
      ["cold storage", "tầng lưu backup giá thấp cho bản giữ lâu"],
      ["virtual tape library (VTL)", "thư viện băng từ ảo của Tape Gateway"],
      ["offline data transfer", "chuyển dữ liệu bằng thiết bị vật lý thay vì qua mạng"],
    ],
  },
// ───────────────────────── 4-4 ─────────────────────────
  {
    id: "4-4",
    module: 4,
    title: "Mua compute đúng cách: On-Demand, Reserved Instances, Savings Plans, Spot, Dedicated",
    mins: 28,
    goals: [
      "Phân biệt các purchasing option của EC2 và biết mỗi loại hợp với kiểu tải nào",
      "So sánh Reserved Instances (Standard/Convertible, regional/zonal) với các loại Savings Plans",
      "Thiết kế hệ thống dùng Spot Instances an toàn: interruption notice, Spot Fleet, mixed instances trong Auto Scaling group",
      "Chọn Dedicated Hosts, Dedicated Instances, Capacity Reservations khi đề nhắc license hoặc đảm bảo công suất",
      "Xác định mức availability cần thiết cho production và non-production để không trả tiền thừa",
    ],
    html: `
<h3>Cùng một instance, nhiều cách trả tiền</h3>
<p>Task 4.2 (Design cost-optimized compute solutions) có một dòng kiến thức xuất hiện trong rất nhiều câu hỏi: <b>AWS purchasing options</b> (Spot Instances, Reserved Instances, Savings Plans). Cùng một instance <code>m7g.large</code> chạy cùng một ứng dụng, hóa đơn có thể chênh nhau vài lần tùy cách bạn mua. Bài này dạy cách mua. Bài 4-5 dạy cách <i>dùng</i> compute cho hiệu quả (right-sizing, scaling, serverless, container).</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Hãy nghĩ tới việc đi lại. <b>On-Demand</b> là gọi taxi: cần là có, trả theo quãng đường, giá cao nhất. <b>Reserved Instances / Savings Plans</b> là mua vé tháng: cam kết dài hạn nên rẻ hơn nhiều, nhưng không đi vẫn mất tiền. <b>Spot</b> là vé giờ chót: rất rẻ, nhưng hãng có thể lấy lại ghế. <b>Dedicated Host</b> là thuê nguyên chiếc xe riêng. <b>Capacity Reservation</b> là giữ chỗ trước: chắc chắn có ghế, nhưng giá vé không giảm.</p>
</div>

<table><tr><th>Purchasing option</th><th>Cam kết</th><th>Điểm chính</th><th>Hợp với</th></tr>
<tr><td><b>On-Demand Instances</b></td><td>Không</td><td>Trả theo giây, không ràng buộc</td><td>Tải ngắn hạn, thất thường, không được gián đoạn</td></tr>
<tr><td><b>Reserved Instances (RI)</b></td><td>1 hoặc 3 năm, theo cấu hình instance</td><td>Giảm giá hóa đơn cho instance khớp thuộc tính</td><td>Tải ổn định, biết chắc loại máy</td></tr>
<tr><td><b>Savings Plans</b></td><td>1 hoặc 3 năm, theo USD mỗi giờ</td><td>Linh hoạt hơn RI, AWS khuyên dùng</td><td>Tải ổn định nhưng có thể đổi loại máy, Region, dịch vụ</td></tr>
<tr><td><b>Spot Instances</b></td><td>Không</td><td>Dùng công suất dư, giảm sâu, có thể bị thu hồi</td><td>Batch, phân tích dữ liệu, tải stateless chịu được gián đoạn</td></tr>
<tr><td><b>Dedicated Hosts</b></td><td>Tùy chọn</td><td>Nguyên một server vật lý, thấy socket/core</td><td>BYOL theo socket/core, tuân thủ</td></tr>
<tr><td><b>Dedicated Instances</b></td><td>Không</td><td>Phần cứng chỉ dành cho một account, tính theo instance</td><td>Yêu cầu "single-tenant hardware" nhưng không cần quản lý host</td></tr>
<tr><td><b>Capacity Reservations</b></td><td>Không (loại dùng ngay)</td><td>Giữ công suất trong một AZ, không giảm giá</td><td>Sự kiện quan trọng, DR, cần chắc chắn launch được</td></tr></table>

<h3>On-Demand: mốc so sánh</h3>
<p>Với <b>On-Demand Instances</b>, bạn trả cho compute theo giây và không có cam kết dài hạn. AWS khuyên dùng On-Demand cho ứng dụng có tải ngắn hạn, thất thường và <b>không thể bị gián đoạn</b>. Mọi mức giảm giá ở phần sau đều được tính so với giá On-Demand.</p>
<p>On-Demand là đáp án khi đề nói: hệ thống mới chưa rõ tải, môi trường thử nghiệm vài tuần, hoặc đợt tăng tải bất ngờ chồng lên phần đã cam kết. On-Demand <b>không</b> là đáp án khi đề nói máy chạy 24/7 suốt nhiều năm và hỏi phương án "MOST cost-effective".</p>

<h3>Reserved Instances: cam kết theo cấu hình</h3>
<p><b>Reserved Instance</b> không phải là một instance vật lý. Đó là một <b>khoản giảm giá hóa đơn</b> áp lên các On-Demand Instance trong account có thuộc tính khớp. Bốn thuộc tính quyết định giá RI: <b>instance type</b> (ví dụ m5.large), <b>Region</b>, <b>tenancy</b> (shared hay dedicated) và <b>platform</b> (Linux hay Windows).</p>
<ul>
<li><b>Kỳ hạn</b>: 1 năm hoặc 3 năm, 3 năm giảm nhiều hơn. Mua rồi <b>không hủy được</b>. Hết hạn, instance vẫn chạy nhưng quay về giá On-Demand (RI không tự gia hạn).</li>
<li><b>Payment options</b>: <b>All Upfront</b> (trả hết từ đầu), <b>Partial Upfront</b> (trả trước một phần, phần còn lại theo giờ với giá đã giảm), <b>No Upfront</b> (không trả trước, tính giá giờ đã giảm cho mọi giờ trong kỳ hạn dù có dùng hay không). Trả trước càng nhiều thì tiết kiệm càng nhiều.</li>
</ul>
<table><tr><th></th><th>Standard RI</th><th>Convertible RI</th></tr>
<tr><td>Mức giảm</td><td>Cao nhất</td><td>Thấp hơn Standard</td></tr>
<tr><td>Đổi (exchange) sang họ máy, platform, tenancy khác</td><td>Không</td><td>Có, đổi lấy một Convertible RI khác</td></tr>
<tr><td>Bán lại trên Reserved Instance Marketplace</td><td>Có</td><td>Không</td></tr></table>
<p><b>Scope</b> của RI là regional hoặc zonal, giá hai loại như nhau:</p>
<table><tr><th></th><th>Regional RI</th><th>Zonal RI</th></tr>
<tr><td>Giữ công suất (capacity reservation)</td><td><b>Không</b></td><td><b>Có</b>, trong AZ đã chọn</td></tr>
<tr><td>Linh hoạt AZ</td><td>Áp cho mọi AZ trong Region</td><td>Chỉ AZ đã chọn</td></tr>
<tr><td>Linh hoạt kích cỡ (instance size flexibility)</td><td>Có, trong cùng họ máy (chỉ Linux/Unix, default tenancy)</td><td>Không</td></tr></table>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>"Reserved" không có nghĩa là luôn giữ chỗ. Chỉ <b>zonal RI</b> giữ công suất. <b>Regional RI và Savings Plans chỉ giảm giá</b>, không đảm bảo launch được instance khi AZ hết công suất. Nếu đề cần "guaranteed capacity" mà không muốn cam kết 1–3 năm, đáp án là <b>On-Demand Capacity Reservation</b>.</p>
</div>

<h3>Savings Plans: cam kết theo số tiền mỗi giờ</h3>
<p><b>Savings Plans</b> đổi cách cam kết: thay vì hứa dùng một cấu hình máy, bạn hứa chi một mức compute nhất định, đo bằng <b>USD mỗi giờ</b>, trong 1 hoặc 3 năm. Phần dùng trong mức cam kết được giá thấp, phần vượt tính giá On-Demand. Có cùng ba kiểu thanh toán All upfront, Partial upfront, No upfront. Hiện AWS có <b>bốn</b> loại:</p>
<table><tr><th>Loại</th><th>Giảm tối đa</th><th>Áp cho</th><th>Mức linh hoạt</th></tr>
<tr><td><b>Compute Savings Plans</b></td><td>66%</td><td>EC2, AWS Fargate, AWS Lambda</td><td>Bất kể họ máy, kích cỡ, Region, OS, tenancy</td></tr>
<tr><td><b>EC2 Instance Savings Plans</b></td><td>72%</td><td>Chỉ EC2</td><td>Gắn với một họ máy trong một Region; đổi được kích cỡ, OS, tenancy</td></tr>
<tr><td><b>SageMaker AI Savings Plans</b></td><td>64%</td><td>Mức dùng instance của Amazon SageMaker AI</td><td>Bất kể họ máy, kích cỡ, Region, thành phần</td></tr>
<tr><td><b>Database Savings Plans</b></td><td>35%</td><td>Aurora, RDS, DynamoDB, ElastiCache và một số dịch vụ database khác</td><td>Bất kể engine, họ máy, kích cỡ, Region (học kỹ ở bài 4-6)</td></tr></table>
<p>Hai điều cần nhớ thêm: <b>Spot Instances không được Savings Plans che phủ</b>, và điều khoản cam kết của Savings Plans không sửa được sau khi mua (dùng nhiều hơn thì mua thêm plan).</p>
<p>Trong tài liệu EC2, AWS ghi rõ: <b>khuyên dùng Savings Plans hơn Reserved Instances</b> vì dễ và linh hoạt hơn, với mức giá thấp tương đương (tới 72% so với On-Demand).</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Minh xem Cost Explorer và thấy nền tảng đặt bánh luôn có ít nhất 20 instance chạy suốt ngày đêm, nhưng đội đang chuyển dần API sang container trên Fargate và muốn đổi sang Graviton. Nếu mua Standard RI cho m5, khoản cam kết sẽ lãng phí khi máy m5 biến mất. Minh mua <b>Compute Savings Plans</b> 1 năm cho mức nền: khoản giảm giá đi theo cả khi tải chuyển từ EC2 sang Fargate hay đổi họ máy. Phần tải tăng vào dịp Trung thu chạy On-Demand, còn job tạo báo cáo ban đêm chạy Spot.</p>
</div>

<h3>Chọn RI hay Savings Plans, và mua ở đâu?</h3>
<ul>
<li>Cần <b>linh hoạt nhất</b> (đổi họ máy, Region, sang Fargate/Lambda) → Compute Savings Plans.</li>
<li>Chắc chắn ở lại một họ máy trong một Region và muốn <b>giảm sâu nhất</b> → EC2 Instance Savings Plans (hoặc Standard RI).</li>
<li>Cần <b>giảm giá kèm giữ công suất</b> trong một AZ → zonal RI, hoặc Capacity Reservation kết hợp Savings Plans / regional RI.</li>
<li>Có thể muốn <b>bán lại</b> phần cam kết thừa → Standard RI (bán trên Reserved Instance Marketplace).</li>
<li>Trong AWS Organizations, ưu đãi RI và Savings Plans được chia sẻ giữa các account nhờ consolidated billing (bài 4-1). Cost Explorer đưa ra <b>khuyến nghị mức cam kết</b> dựa trên lịch sử dùng; AWS Budgets theo dõi utilization và coverage.</li>
</ul>

<h3>Spot Instances: rẻ nhất, nhưng phải chịu được gián đoạn</h3>
<p><b>Spot Instance</b> dùng công suất EC2 đang dư với giá thấp hơn On-Demand, mức giảm có thể tới <b>90%</b>. Giá Spot do Amazon EC2 đặt và điều chỉnh dần theo cung cầu dài hạn. Đổi lại, khi EC2 cần lấy lại công suất, instance của bạn bị <b>interrupt</b>: terminate, stop hoặc hibernate tùy cấu hình.</p>
<ul>
<li><b>Spot Instance interruption notice</b>: cảnh báo phát ra <b>hai phút</b> trước khi EC2 stop hoặc terminate instance. Cảnh báo có ở hai nơi: một event của <b>Amazon EventBridge</b> và mục <code>instance-action</code> trong instance metadata. Riêng hành vi hibernate thì quá trình bắt đầu ngay, không có hai phút chờ.</li>
<li><b>Rebalance recommendation</b>: tín hiệu sớm hơn, báo rằng instance đang có nguy cơ bị interrupt cao, để bạn chủ động chuyển tải.</li>
<li>Spot hợp với: phân tích dữ liệu, batch job, xử lý nền, CI/CD, render, các worker stateless đọc từ queue. Spot <b>không</b> hợp với: database chính, ứng dụng stateful không có checkpoint, tải không được phép gián đoạn.</li>
</ul>
<div class="flow"><span>EC2 cần lại công suất</span><span>Interruption notice (2 phút)</span><span>EventBridge / instance metadata</span><span>Ứng dụng lưu checkpoint, trả message về queue</span><span>Instance bị thu hồi</span></div>
<p>Để dùng Spot ở quy mô lớn, đừng xin từng instance lẻ:</p>
<ul>
<li><b>Spot Fleet / EC2 Fleet</b>: xin một tập instance trải trên nhiều instance type và nhiều AZ (nhiều "Spot capacity pool"), nhờ đó một pool bị thu hồi thì vẫn còn pool khác.</li>
<li><b>Auto Scaling group với mixed instances policy</b>: một Auto Scaling group có thể chạy và tự co giãn cả On-Demand lẫn Spot. Cách phổ biến: một phần nền On-Demand (được Savings Plans hoặc RI giảm giá), phần còn lại là Spot trên nhiều instance type.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Đề cho một job xử lý ảnh "can be restarted", "fault-tolerant", "flexible start time" rồi hỏi phương án rẻ nhất → Spot. Nhưng chỉ cần thêm một câu "the job must not be interrupted" hoặc "must complete within a fixed window with guaranteed capacity" thì Spot thành đáp án sai, dù rẻ nhất.</p>
</div>

<h3>Dedicated Hosts, Dedicated Instances và BYOL</h3>
<p>Mặc định, instance của bạn chạy trên phần cứng dùng chung với khách hàng khác (shared tenancy). Hai lựa chọn "riêng" hay bị nhầm:</p>
<table><tr><th></th><th>Dedicated Host</th><th>Dedicated Instance</th></tr>
<tr><td>Là gì</td><td>Một server vật lý dành trọn cho bạn</td><td>Instance chạy trên phần cứng chỉ dành cho một AWS account</td></tr>
<tr><td>Tính tiền</td><td>Theo host</td><td>Theo instance</td></tr>
<tr><td>Thấy số socket, physical core</td><td>Có</td><td>Không</td></tr>
<tr><td>Host affinity, điều khiển vị trí đặt instance</td><td>Có</td><td>Không</td></tr>
<tr><td>Bring Your Own License (BYOL)</td><td>Hỗ trợ đầy đủ: license theo socket, core, VM</td><td>Hỗ trợ một phần</td></tr></table>
<p><b>BYOL</b> (mang license sẵn có lên cloud) là cách tiết kiệm lớn với Windows Server, SQL Server, Oracle… vì bạn không trả lại tiền license trong giá instance. Nếu license tính theo <b>socket hoặc physical core</b>, bạn cần <b>Dedicated Hosts</b>. Có thể mua <b>Dedicated Host Reservations</b> để giảm tới 70% so với giá On-Demand của Dedicated Host.</p>
<p><b>AWS License Manager</b> là nơi quản lý tập trung license của các hãng (Microsoft, SAP, Oracle, IBM…) trên nhiều account và Region: đặt luật giới hạn cứng hoặc mềm theo vCPU, core, socket hay số máy để <b>chặn việc dùng quá license trước khi nó xảy ra</b>, và theo dõi cả server on-premises khi kết hợp AWS Systems Manager.</p>

<h3>On-Demand Capacity Reservations: giữ chỗ, không giảm giá</h3>
<p><b>Capacity Reservation</b> giữ công suất EC2 cho một instance type trong <b>một Availability Zone cụ thể</b>, trong thời gian bao lâu tùy bạn. Loại dùng ngay <b>không có cam kết kỳ hạn</b>: tạo, sửa, hủy bất cứ lúc nào. Bản thân nó <b>không giảm giá</b>; muốn rẻ hơn, kết hợp với Savings Plans hoặc regional RI (khoản giảm giá sẽ áp lên phần công suất đã giữ).</p>
<p>Dùng khi: sự kiện bán hàng lớn, môi trường DR phải chắc chắn bật được, yêu cầu tuân thủ về đảm bảo công suất. Lưu ý chi phí: công suất đã giữ là công suất phải trả, kể cả khi chưa có instance nào chạy trong đó. Vì vậy với non-production, giữ chỗ gần như luôn là lãng phí.</p>

<h3>Production và non-production: availability nào thì trả tiền nấy</h3>
<p>Exam guide yêu cầu bạn "xác định mức availability cần thiết cho từng lớp workload". Ý chính: <b>đừng mua độ sẵn sàng của production cho môi trường không cần nó</b>.</p>
<table><tr><th></th><th>Production</th><th>Non-production (dev, test, staging)</th></tr>
<tr><td>Số AZ</td><td>Multi-AZ, có dự phòng</td><td>Thường một AZ là đủ</td></tr>
<tr><td>Purchasing option</td><td>Nền: Savings Plans/RI; đỉnh: On-Demand; phần chịu gián đoạn: Spot</td><td>Spot hoặc On-Demand, hiếm khi cam kết dài hạn</td></tr>
<tr><td>Thời gian chạy</td><td>24/7</td><td>Tắt ngoài giờ làm việc (scheduled scaling về 0, stop, hibernate)</td></tr>
<tr><td>Kích cỡ</td><td>Theo tải thật, có headroom</td><td>Nhỏ hơn, có thể dùng instance burstable</td></tr></table>
<p>Một điểm nữa về <b>global infrastructure</b>: giá của cùng một instance type <b>khác nhau giữa các Region</b>. Với tải không bị ràng buộc về độ trễ hay nơi lưu dữ liệu (batch, huấn luyện mô hình, môi trường dev), chạy ở Region rẻ hơn là một cách tối ưu hợp lệ. Nhưng nếu đề có yêu cầu data residency hoặc người dùng cần độ trễ thấp, "chuyển sang Region rẻ nhất" là đáp án sai. Trải instance ra nhiều AZ không làm tăng giá instance, nhưng dữ liệu đi qua lại giữa các AZ thì có tính phí truyền (bài 4-7).</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li><b>"steady-state", "runs 24/7 for the next 3 years", "predictable"</b> → Savings Plans hoặc Reserved Instances.</li>
<li><b>"may change instance families / move to Fargate or Lambda"</b> → Compute Savings Plans.</li>
<li><b>"same instance family in one Region, highest discount"</b> → EC2 Instance Savings Plans hoặc Standard RI.</li>
<li><b>"may need to change instance family, wants RI"</b> → Convertible RI. <b>"sell unused reservation"</b> → Standard RI trên Reserved Instance Marketplace.</li>
<li><b>"fault-tolerant", "can be interrupted", "stateless batch", "flexible start"</b> → Spot Instances (Spot Fleet, hoặc Auto Scaling group mixed instances).</li>
<li><b>"per-socket / per-core licenses", "existing server-bound licenses"</b> → Dedicated Hosts (kèm AWS License Manager để theo dõi).</li>
<li><b>"guaranteed capacity in a specific AZ, no long-term commitment"</b> → On-Demand Capacity Reservation.</li>
<li><b>"short-term, spiky, cannot be interrupted, unknown duration"</b> → On-Demand.</li>
<li><b>"dev/test used only during business hours"</b> → tắt ngoài giờ; không mua cam kết 24/7.</li>
</ul></div>
`,
    summary: [
      "On-Demand: trả theo giây, không cam kết; dành cho tải ngắn hạn, thất thường, không được gián đoạn. Là mốc để tính mọi mức giảm giá.",
      "Reserved Instances: giảm giá hóa đơn theo cấu hình (instance type, Region, tenancy, platform), 1 hoặc 3 năm, All/Partial/No Upfront. Standard giảm nhiều nhất và bán lại được; Convertible đổi được họ máy.",
      "Regional RI linh hoạt AZ và kích cỡ nhưng không giữ công suất; zonal RI giữ công suất trong một AZ.",
      "Savings Plans cam kết USD/giờ: Compute (tới 66%, áp cho EC2, Fargate, Lambda), EC2 Instance (tới 72%, một họ máy trong một Region), SageMaker AI, Database. AWS khuyên dùng Savings Plans hơn RI.",
      "Spot: giảm tới 90%, có thể bị thu hồi với interruption notice 2 phút (EventBridge, instance metadata). Dùng Spot Fleet hoặc Auto Scaling group mixed instances trên nhiều instance type và AZ.",
      "Dedicated Host: nguyên server vật lý, thấy socket/core, dùng cho BYOL theo socket/core; Dedicated Instance: phần cứng riêng cho một account, tính theo instance. License Manager theo dõi và chặn dùng quá license.",
      "Capacity Reservation giữ công suất trong một AZ, không cam kết kỳ hạn, không giảm giá. Non-production không cần availability và cam kết như production: tắt ngoài giờ, dùng Spot.",
    ],
    terms: [
      ["purchasing option", "cách mua/trả tiền cho instance"],
      ["steady-state workload", "tải ổn định, chạy liên tục"],
      ["Convertible Reserved Instance", "RI đổi được sang cấu hình khác"],
      ["regional / zonal scope", "phạm vi RI theo Region hoặc theo một AZ"],
      ["hourly commitment", "mức cam kết chi tiêu mỗi giờ (Savings Plans)"],
      ["Spot interruption notice", "cảnh báo 2 phút trước khi Spot bị thu hồi"],
      ["Spot capacity pool", "nhóm instance dư cùng loại trong cùng AZ"],
      ["mixed instances policy", "Auto Scaling group gồm cả On-Demand và Spot, nhiều instance type"],
      ["tenancy", "kiểu thuê phần cứng: dùng chung hay dành riêng"],
      ["Bring Your Own License (BYOL)", "mang license sẵn có lên AWS"],
      ["Capacity Reservation", "giữ trước công suất EC2 trong một AZ"],
      ["fault-tolerant", "chịu được lỗi/gián đoạn"],
    ],
  },
// ───────────────────────── 4-5 ─────────────────────────
  {
    id: "4-5",
    module: 4,
    title: "Dùng compute hiệu quả: right-sizing, scaling, load balancer, serverless, edge và hybrid",
    mins: 30,
    goals: [
      "Chọn đúng instance family và size cho workload, dùng AWS Compute Optimizer để right-size",
      "Chọn chiến lược scaling phù hợp: horizontal hay vertical, target tracking, step, scheduled, predictive, hibernation, warm pool",
      "Chọn ALB, NLB hay Gateway Load Balancer theo đúng tầng và nhu cầu",
      "So sánh chi phí và phạm vi dùng của AWS Lambda, Amazon EC2 và AWS Fargate (kể cả Fargate Spot)",
      "Biết khi nào đưa compute ra edge (CloudFront Functions, Lambda@Edge, Local Zones, Wavelength) hoặc về on-premises (Outposts, ECS/EKS Anywhere)",
    ],
    html: `
<h3>Mua rẻ chưa đủ, phải dùng cho hết</h3>
<p>Bài 4-4 trả lời "trả tiền kiểu gì". Bài này trả lời câu còn lại của Task 4.2: "<b>có đang trả cho công suất không dùng tới không?</b>". Một instance được giảm giá 72% nhưng chỉ dùng 5% CPU vẫn là lãng phí. Bốn đòn bẩy chính: chọn đúng loại và kích cỡ máy, co giãn theo tải, chọn đúng mô hình compute (EC2, container, serverless), và đặt compute đúng chỗ (Region, edge, on-premises).</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Giống vận hành bếp bánh. <b>Right-sizing</b> là mua lò vừa với lượng bánh thật. <b>Auto scaling</b> là bật thêm lò giờ cao điểm, tắt bớt lúc vắng. <b>Serverless</b> là thuê bếp theo từng mẻ, không có đơn thì không tốn đồng nào. <b>Edge</b> là đặt quầy nhỏ sát khách để khỏi chở bánh đi xa.</p>
</div>

<h3>Instance families, sizes và cách đọc tên instance</h3>
<p>Tên instance type gồm <b>instance family</b> và <b>size</b>, ví dụ <code>c7gn.xlarge</code>. Trong phần family: ký tự đầu là <b>series</b> (c), tiếp theo là <b>thế hệ</b> (7), rồi tới các <b>option</b> (gn).</p>
<table><tr><th>Series</th><th>Nhóm</th><th>Workload điển hình</th></tr>
<tr><td><b>M</b></td><td>General purpose</td><td>Web/app server, tải cân bằng CPU và RAM</td></tr>
<tr><td><b>T</b></td><td>Burstable performance</td><td>Tải trung bình thấp, thỉnh thoảng tăng vọt: dev/test, web nhỏ</td></tr>
<tr><td><b>C</b></td><td>Compute optimized</td><td>Batch nặng CPU, encode video, game server, mô phỏng khoa học</td></tr>
<tr><td><b>R</b>, <b>X</b></td><td>Memory optimized / memory intensive</td><td>Cache trong RAM, database in-memory, phân tích dữ liệu lớn trong RAM</td></tr>
<tr><td><b>I</b>, <b>D</b></td><td>Storage optimized / dense storage</td><td>I/O cục bộ rất cao, NoSQL, data warehouse trên đĩa cục bộ</td></tr>
<tr><td><b>P</b>, <b>G</b></td><td>GPU accelerated / graphics intensive</td><td>Machine learning, render đồ họa</td></tr></table>
<p>Các option hay gặp: <b>g</b> = AWS Graviton processors, <b>a</b> = AMD, <b>i</b> = Intel, <b>d</b> = có instance store, <b>n</b> = tối ưu network và EBS.</p>
<ul>
<li><b>AWS Graviton</b>: dòng processor do AWS thiết kế. Theo AWS, instance Graviton có giá thấp hơn tới 20% so với instance x86 tương đương và dùng ít năng lượng hơn tới 60% cho cùng hiệu năng. Điều kiện: phần mềm phải chạy được trên kiến trúc arm64 (đa số ngôn ngữ thông dịch, container đa kiến trúc chạy tốt; phần mềm đóng gói sẵn chỉ cho x86 thì không).</li>
<li><b>Burstable (T)</b>: cho một mức CPU nền (baseline) và được <b>burst</b> vượt mức nền nhờ <b>CPU credits</b>. Dưới mức nền thì tích credit, trên mức nền thì tiêu credit. Ở <b>Standard mode</b>, hết credit thì CPU tụt dần về mức nền. Ở <b>Unlimited mode</b>, instance vẫn burst được, nhưng nếu CPU trung bình trong 24 giờ vượt mức nền thì bạn trả thêm tiền cho surplus credits.</li>
<li><b>Size</b> (large, xlarge, 2xlarge…): mỗi bậc tăng tài nguyên và giá tương ứng. Chọn size theo số đo thật, không theo cảm giác.</li>
<li><b>Virtualization</b>: phần lớn instance là máy ảo chạy trên hypervisor của AWS. Instance <b>bare metal</b> (đuôi <code>.metal</code>) cho ứng dụng truy cập thẳng phần cứng, dành cho workload cần môi trường không ảo hóa hoặc tự chạy hypervisor riêng. Đề chỉ nhắc tới bare metal khi có yêu cầu như vậy; workload thông thường dùng instance ảo hóa.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Ứng dụng chạy CPU 80% liên tục trên <code>t3</code> ở Unlimited mode có thể đắt hơn một instance M hoặc C cùng cỡ, vì phải trả surplus credits. Burstable chỉ rẻ khi tải trung bình <b>thấp hơn mức nền</b>. Ngược lại, đặt một web nội bộ ít người dùng lên <code>c7i.4xlarge</code> là over-provisioned.</p>
</div>

<h3>Right-sizing với AWS Compute Optimizer</h3>
<p><b>AWS Compute Optimizer</b> phân tích cấu hình và metric sử dụng của resource để đưa ra <b>khuyến nghị right-sizing</b> và tìm <b>resource nhàn rỗi</b>. Bạn phải <b>opt in</b> thì nó mới phân tích. Mặc định nó xem metric Amazon CloudWatch của <b>14 ngày</b> gần nhất; tính năng trả phí <b>enhanced infrastructure metrics</b> kéo dài khoảng nhìn lại lên <b>93 ngày</b> (hữu ích với tải có chu kỳ theo tháng). Khuyến nghị dựa trên phân tích mặc định không tính thêm phí.</p>
<ul>
<li>Resource được hỗ trợ gồm: EC2 instances, EC2 Auto Scaling groups, EBS volumes, Lambda functions, ECS services trên Fargate, database Aurora và RDS, cùng một số loại khác.</li>
<li>Mỗi EC2 instance được xếp loại: <b>Under-provisioned</b> (thiếu, ảnh hưởng hiệu năng), <b>Over-provisioned</b> (thừa, tốn tiền vô ích) hoặc <b>Optimized</b>.</li>
<li>Đăng ký ở management account của organization thì xem được khuyến nghị cho nhiều account và nhiều Region.</li>
<li>Mặc định CloudWatch không có metric bộ nhớ của EC2. Muốn khuyến nghị tính cả RAM, cài CloudWatch agent để gửi memory metric.</li>
</ul>
<p>Phân biệt nhanh: <b>Compute Optimizer</b> nói "nên đổi sang cỡ máy nào"; <b>Cost Explorer</b> nói "tiền đi đâu, nên cam kết Savings Plans bao nhiêu"; <b>Trusted Advisor</b> kiểm tra best practice nói chung (bài 4-1).</p>

<h3>Scaling: horizontal hay vertical, và chọn policy nào</h3>
<table><tr><th></th><th>Vertical scaling (scale up/down)</th><th>Horizontal scaling (scale out/in)</th></tr>
<tr><td>Cách làm</td><td>Đổi sang instance to hơn hoặc nhỏ hơn</td><td>Thêm hoặc bớt số instance</td></tr>
<tr><td>Gián đoạn</td><td>Thường phải stop instance để đổi type</td><td>Không, nếu ứng dụng stateless sau load balancer</td></tr>
<tr><td>Giới hạn</td><td>Tới size lớn nhất của họ máy</td><td>Gần như không giới hạn</td></tr>
<tr><td>Chi phí</td><td>Trả cho đỉnh tải suốt ngày</td><td>Trả theo tải thật từng lúc</td></tr>
<tr><td>Hợp với</td><td>Ứng dụng khó tách, database đơn node</td><td>Web/app stateless, worker đọc queue</td></tr></table>
<p>Với workload <b>elastic</b>, horizontal scaling bằng <b>Amazon EC2 Auto Scaling</b> gần như luôn là đáp án tiết kiệm. Các kiểu scaling policy:</p>
<table><tr><th>Policy</th><th>Hoạt động</th><th>Dùng khi</th></tr>
<tr><td><b>Target tracking</b></td><td>Chọn một metric và giá trị mục tiêu (ví dụ CPU trung bình 50%); Auto Scaling tự thêm bớt để giữ quanh mức đó</td><td>Mặc định nên chọn; AWS khuyên dùng mạnh cho metric như CPU trung bình hay số request trên mỗi target</td></tr>
<tr><td><b>Step scaling</b></td><td>Co giãn theo từng nấc định sẵn dựa trên CloudWatch alarm (vượt càng nhiều, thêm càng nhiều)</td><td>Cần kiểm soát mức phản ứng theo từng ngưỡng</td></tr>
<tr><td><b>Simple scaling</b></td><td>Một mức điều chỉnh duy nhất, có cooldown giữa các lần</td><td>Kiểu cũ, ít khi là đáp án tốt nhất</td></tr>
<tr><td><b>Scheduled scaling</b></td><td>Đổi desired capacity vào giờ định trước</td><td>Tải thay đổi <b>biết trước</b>: giờ hành chính, đợt sale có lịch</td></tr>
<tr><td><b>Predictive scaling</b></td><td>Phân tích dữ liệu tải quá khứ để tìm chu kỳ ngày/tuần, dự báo và tăng công suất <b>trước</b> khi tải tới</td><td>Tải có chu kỳ lặp lại, ứng dụng khởi động lâu</td></tr></table>
<p>Dynamic scaling (target tracking, step) là <b>phản ứng</b> sau khi metric đổi; scheduled và predictive là <b>chủ động</b> trước. Các kiểu này dùng kết hợp được.</p>

<h3>Hibernation, warm pool và tắt máy ngoài giờ</h3>
<p>Một instance <b>stopped</b> không bị tính tiền instance, chỉ còn tiền EBS. Với môi trường non-production, tắt ngoài giờ làm việc là cách tiết kiệm đơn giản nhất. Nhưng có ứng dụng mất rất lâu để khởi động và nạp dữ liệu vào RAM. Khi đó dùng <b>EC2 hibernation</b>:</p>
<ul>
<li>Khi hibernate, EC2 lưu nội dung <b>RAM xuống EBS root volume</b>. Khi start lại, RAM được nạp lại, các process tiếp tục chạy, instance giữ nguyên instance ID.</li>
<li>Trong lúc hibernated (trạng thái stopped) bạn <b>không trả tiền instance</b>, chỉ trả tiền lưu trữ EBS, gồm cả phần chứa RAM.</li>
<li><b>Điều kiện</b>: phải bật hibernation <b>ngay lúc launch</b> (không bật được cho instance đang có); root volume phải là <b>EBS</b> (không phải instance store), <b>được mã hóa</b> và đủ chỗ chứa RAM; RAM của instance Linux phải dưới <b>150 GiB</b>; bare metal không hỗ trợ; dùng được với On-Demand và Spot Instance.</li>
</ul>
<p><b>Warm pool</b> của Auto Scaling group là một nhóm instance đã khởi tạo sẵn nằm cạnh group, giữ ở một trong ba trạng thái: <b>Stopped</b>, <b>Running</b> hoặc <b>Hibernated</b>. Với instance stopped bạn chỉ trả tiền volume và Elastic IP gắn kèm, nên warm pool giúp scale out nhanh mà không phải chạy thừa máy cả ngày.</p>
<div class="flow"><span>Hết giờ làm việc</span><span>Hibernate (RAM → EBS root đã mã hóa)</span><span>Chỉ trả tiền EBS</span><span>Sáng hôm sau: start</span><span>Process chạy tiếp, không khởi động lại</span></div>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hệ thống gợi ý bánh của BánhNgon nạp một mô hình lớn vào RAM, mất gần nửa giờ mới sẵn sàng. Môi trường staging chỉ dùng trong giờ hành chính. Minh bật hibernation cho các instance staging (root EBS đã mã hóa) và dùng lịch để hibernate lúc 19 giờ, start lúc 8 giờ: ban đêm chỉ còn tiền EBS, buổi sáng ứng dụng chạy tiếp ngay. Với production, Minh dùng target tracking theo số request trên mỗi target, thêm scheduled scaling trước khung giờ đặt bánh sinh nhật cuối tuần.</p>
</div>

<h3>Chọn load balancer: ALB, NLB hay Gateway Load Balancer</h3>
<table><tr><th></th><th>Application Load Balancer</th><th>Network Load Balancer</th><th>Gateway Load Balancer</th></tr>
<tr><td>Tầng OSI</td><td>Layer 7 (application)</td><td>Layer 4 (transport)</td><td>Layer 3 (network)</td></tr>
<tr><td>Giao thức</td><td>HTTP, HTTPS</td><td>TCP, UDP, TLS</td><td>Chuyển traffic tới appliance qua GENEVE</td></tr>
<tr><td>Điểm mạnh</td><td>Định tuyến theo nội dung: path, host header; target là EC2, container, IP, Lambda function</td><td>Xử lý hàng triệu request mỗi giây; IP tĩnh mỗi AZ, gắn được Elastic IP</td><td>Triển khai, co giãn, quản lý virtual appliance: firewall, IDS/IPS, deep packet inspection</td></tr>
<tr><td>Chọn khi</td><td>Web, API, microservices; nhiều dịch vụ dùng chung một load balancer</td><td>Hiệu năng cực cao, giao thức không phải HTTP, cần IP cố định để whitelist</td><td>Mọi traffic phải đi qua thiết bị bảo mật của bên thứ ba</td></tr></table>
<p>Góc nhìn chi phí: load balancer tính tiền theo thời gian chạy và lượng xử lý, nên <b>ít load balancer hơn là rẻ hơn</b>. Một ALB với nhiều listener rule (theo host, theo path) có thể đứng trước hàng chục microservice, thay vì mỗi dịch vụ một load balancer. Ngược lại, đừng dùng ALB cho giao thức TCP thuần, và đừng dùng NLB khi cần định tuyến theo URL.</p>

<h3>Lambda, EC2 hay Fargate: trả theo cái gì?</h3>
<table><tr><th></th><th>Amazon EC2</th><th>AWS Fargate</th><th>AWS Lambda</th></tr>
<tr><td>Bạn quản lý</td><td>OS, patch, scaling, công suất</td><td>Chỉ container và task definition</td><td>Chỉ code</td></tr>
<tr><td>Trả tiền theo</td><td>Thời gian instance chạy, dù bận hay rảnh</td><td>vCPU và memory mà task yêu cầu, trong lúc task chạy</td><td>Số request và thời gian chạy (theo mức memory cấu hình)</td></tr>
<tr><td>Khi rảnh</td><td>Vẫn tốn tiền</td><td>Không có task thì không tốn</td><td>Không có request thì không tốn</td></tr>
<tr><td>Giới hạn chính</td><td>Không</td><td>Chỉ chạy container</td><td>Tối đa <b>30 phút</b> mỗi lần chạy; memory từ 128 MB tới 10.240 MB</td></tr>
<tr><td>Rẻ nhất khi</td><td>Tải cao, ổn định, dùng hết máy; cần Savings Plans/Spot, GPU, license riêng</td><td>Container chạy dài hoặc theo đợt, không muốn quản lý server</td><td>Tải theo sự kiện, thưa hoặc thất thường, xử lý ngắn</td></tr></table>
<ul>
<li><b>Fargate Spot</b>: chạy ECS task chịu được gián đoạn trên công suất dư với giá thấp hơn Fargate thường. Khi AWS cần lại công suất, task bị dừng với cảnh báo <b>hai phút</b> (event gửi EventBridge và tín hiệu SIGTERM tới task). Fargate không tự thay công suất Spot bằng on-demand, nên dịch vụ quan trọng cần phối hợp capacity provider <code>FARGATE</code> làm nền.</li>
<li>Lambda trên kiến trúc <b>arm64 (Graviton)</b> có thể đạt price-performance tốt hơn đáng kể so với x86_64.</li>
<li>Compute Savings Plans áp cho cả ba: EC2, Fargate, Lambda.</li>
</ul>
<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<p>Serverless không tự động rẻ hơn. Một API nhận tải cao đều đặn suốt ngày đêm thường rẻ hơn trên EC2 hoặc container có Savings Plans. Ngược lại, một job chạy vài phút mỗi đêm mà đặt trên EC2 bật 24/7 là lãng phí rõ ràng → Lambda (hoặc Fargate task theo lịch của EventBridge nếu job dài hơn giới hạn của Lambda).</p>
</div>

<h3>Containers, serverless và microservices: tăng mức sử dụng</h3>
<p>Exam guide gọi đây là "optimization of compute utilization". Ý tưởng chung là <b>giảm phần công suất nằm không</b>:</p>
<ul>
<li><b>Containers</b> (Amazon ECS, Amazon EKS): xếp nhiều dịch vụ nhỏ lên chung một cụm instance ("bin packing"), nên mỗi instance được dùng đầy hơn so với mỗi dịch vụ một máy ảo. Trên EC2, bạn còn dùng được Spot và Savings Plans cho cụm.</li>
<li><b>Serverless</b> (Lambda, Fargate): không có công suất chờ, trả đúng phần đã chạy.</li>
<li><b>Microservices</b>: tách ứng dụng monolith thành dịch vụ nhỏ để <b>scale riêng từng phần</b>. Chỉ dịch vụ thanh toán cần thêm công suất thì chỉ scale dịch vụ đó, không phải nhân bản cả khối ứng dụng.</li>
<li>Tách tầng bằng queue (Amazon SQS) cho phép worker chạy Spot và scale theo độ dài queue, thay vì giữ sẵn máy cho đỉnh tải.</li>
</ul>

<h3>Edge processing: đưa xử lý ra gần người dùng</h3>
<p>"Distributed compute strategies (edge processing)" nghĩa là chạy một phần logic ở edge để giảm tải và giảm traffic về origin.</p>
<table><tr><th></th><th>CloudFront Functions</th><th>Lambda@Edge</th></tr>
<tr><td>Ngôn ngữ</td><td>JavaScript</td><td>Node.js và Python</td></tr>
<tr><td>Event</td><td>Viewer request, viewer response</td><td>Viewer và origin request/response</td></tr>
<tr><td>Quy mô</td><td>Tới hàng triệu request mỗi giây</td><td>Tới 10.000 request mỗi giây mỗi Region</td></tr>
<tr><td>Thời gian chạy</td><td>Dưới một mili giây</td><td>Tới 30 giây</td></tr>
<tr><td>Truy cập request body, gọi mạng tùy ý</td><td>Không</td><td>Có</td></tr>
<tr><td>Dùng cho</td><td>Việc nhẹ, chạy rất nhiều: sửa header, redirect, chuẩn hóa cache key, kiểm tra token đơn giản</td><td>Logic nặng hơn: gọi dịch vụ ngoài, xử lý body, thư viện bên thứ ba</td></tr></table>
<ul>
<li><b>AWS Local Zones</b>: đặt compute, storage, database và một số dịch vụ AWS gần các trung tâm dân cư và công nghiệp lớn, cho ứng dụng cần độ trễ thấp tới người dùng ở một thành phố cụ thể, hoặc yêu cầu lưu dữ liệu tại địa phương.</li>
<li><b>AWS Wavelength</b>: đưa compute và storage của AWS ra rìa mạng của nhà mạng viễn thông (communications service provider), cho ứng dụng cần độ trễ thấp tới thiết bị di động.</li>
</ul>

<h3>Hybrid compute: Outposts, ECS Anywhere, EKS Anywhere</h3>
<table><tr><th>Lựa chọn</th><th>Là gì</th><th>Ai quản lý phần cứng</th><th>Chọn khi</th></tr>
<tr><td><b>AWS Outposts</b></td><td>Dịch vụ fully managed mở rộng hạ tầng, dịch vụ, API và công cụ AWS về cơ sở của khách hàng (rack hoặc server)</td><td>AWS vận hành, giám sát như một phần của Region</td><td>Cần độ trễ thấp tới hệ thống on-premises, xử lý dữ liệu tại chỗ, với cùng API như trên Region</td></tr>
<tr><td><b>Amazon ECS Anywhere</b></td><td>Đăng ký server hoặc VM on-premises làm "external instance" của ECS cluster (launch type <code>EXTERNAL</code>)</td><td>Khách hàng</td><td>Tận dụng phần cứng sẵn có để chạy container, control plane do ECS trên cloud lo. Không hỗ trợ Elastic Load Balancing nên hợp với tải outbound hoặc xử lý dữ liệu</td></tr>
<tr><td><b>Amazon EKS Anywhere</b></td><td>Phần mềm chạy và quản lý Kubernetes cluster trên hạ tầng của khách hàng</td><td>Khách hàng (cả control plane cũng do khách hàng quản lý)</td><td>Cần Kubernetes on-premises, kể cả môi trường air-gapped không nối mạng</td></tr>
<tr><td><b>Amazon EKS Distro</b></td><td>Bản phân phối Kubernetes mà Amazon EKS dùng</td><td>Khách hàng tự quản lý hoàn toàn bằng công cụ tự chọn</td><td>Muốn cùng phiên bản Kubernetes như EKS nhưng tự vận hành; không thuộc phạm vi AWS Support Plans</td></tr></table>
<p>Góc nhìn chi phí: Outposts là phần cứng do AWS cung cấp theo hợp đồng có kỳ hạn, nên chỉ hợp lý khi có lý do thật về độ trễ, xử lý tại chỗ hoặc data residency. Nếu doanh nghiệp <b>đã có sẵn server</b> và chỉ cần quản lý container thống nhất, ECS Anywhere hoặc EKS Anywhere tận dụng được khoản đầu tư cũ.</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b><ul>
<li><b>"identify over-provisioned instances", "rightsizing recommendations"</b> → AWS Compute Optimizer.</li>
<li><b>"low average CPU with occasional spikes", "dev/test"</b> → burstable T instances. <b>"memory-intensive / in-memory"</b> → R hoặc X. <b>"compute-intensive batch"</b> → C.</li>
<li><b>"keep average CPU at 50%"</b> → target tracking. <b>"known traffic every weekday at 9 AM"</b> → scheduled scaling. <b>"recurring daily pattern, long warm-up"</b> → predictive scaling.</li>
<li><b>"long time to load data into memory", "resume quickly", "save in-memory state"</b> → EC2 hibernation (root EBS mã hóa, bật lúc launch).</li>
<li><b>"path-based / host-based routing", "HTTP"</b> → ALB. <b>"static IP", "UDP", "millions of requests per second"</b> → NLB. <b>"third-party firewall appliances inspect all traffic"</b> → Gateway Load Balancer.</li>
<li><b>"runs a few minutes, event-driven, infrequent"</b> → Lambda. <b>"containers, no servers to manage"</b> → Fargate. <b>"interruption-tolerant containers, lowest cost"</b> → Fargate Spot.</li>
<li><b>"job runs for several hours"</b> → không phải Lambda (giới hạn 30 phút); chọn Fargate, AWS Batch hoặc EC2 (Spot nếu chịu gián đoạn).</li>
<li><b>"simple header manipulation at the edge at high scale"</b> → CloudFront Functions. <b>"needs network calls or request body at the edge"</b> → Lambda@Edge.</li>
<li><b>"same AWS APIs on premises", "low latency to on-premises systems"</b> → AWS Outposts. <b>"use existing on-premises servers to run ECS tasks"</b> → ECS Anywhere.</li>
</ul></div>
`,
    summary: [
      "Chọn family theo tài nguyên bị nghẽn: M cân bằng, T burstable, C nặng CPU, R/X nặng RAM, I/D nặng đĩa cục bộ, P/G cần GPU. Graviton (chữ g) rẻ hơn x86 tương đương nếu phần mềm chạy được trên arm64.",
      "AWS Compute Optimizer (phải opt in) xem metric CloudWatch 14 ngày, tới 93 ngày với enhanced infrastructure metrics, và xếp loại under-provisioned, over-provisioned, optimized.",
      "Workload elastic nên scale ngang bằng Auto Scaling: target tracking là mặc định, scheduled cho tải biết trước, predictive cho tải có chu kỳ, step khi cần phản ứng theo ngưỡng.",
      "Hibernation lưu RAM xuống EBS root đã mã hóa, phải bật lúc launch, RAM Linux dưới 150 GiB; khi hibernated chỉ trả tiền EBS. Warm pool giữ instance sẵn ở trạng thái Stopped, Running hoặc Hibernated.",
      "ALB = Layer 7, định tuyến theo path/host, gộp nhiều dịch vụ; NLB = Layer 4, IP tĩnh, hiệu năng cực cao; Gateway Load Balancer = Layer 3, đưa traffic qua virtual appliance.",
      "Lambda trả theo request và thời gian chạy (tối đa 30 phút); Fargate trả theo vCPU và memory của task; EC2 trả theo thời gian máy chạy. Tải thưa → serverless; tải cao ổn định → EC2/container có cam kết. Fargate Spot cho container chịu gián đoạn.",
      "Edge: CloudFront Functions cho việc nhẹ quy mô lớn, Lambda@Edge cho logic nặng hơn; Local Zones và Wavelength đưa compute gần người dùng. Hybrid: Outposts (AWS quản lý phần cứng), ECS/EKS Anywhere (dùng phần cứng của bạn).",
    ],
    terms: [
      ["over-provisioned / under-provisioned", "cấp thừa / cấp thiếu tài nguyên"],
      ["burstable performance instance", "instance có CPU nền và được tăng vọt nhờ CPU credits"],
      ["compute optimized / memory optimized", "họ máy tối ưu CPU / tối ưu bộ nhớ"],
      ["horizontal scaling (scale out/in)", "thêm bớt số instance"],
      ["vertical scaling (scale up/down)", "đổi sang instance lớn hơn hoặc nhỏ hơn"],
      ["target tracking scaling", "giữ một metric quanh giá trị mục tiêu"],
      ["predictive scaling", "dự báo tải theo chu kỳ để tăng công suất trước"],
      ["hibernation", "ngủ đông: lưu RAM xuống EBS rồi dừng instance"],
      ["warm pool", "nhóm instance khởi tạo sẵn cạnh Auto Scaling group"],
      ["virtual appliance", "thiết bị mạng/bảo mật dạng máy ảo của bên thứ ba"],
      ["edge processing", "xử lý tại edge, gần người dùng"],
      ["external instance", "server on-premises đăng ký vào ECS cluster (ECS Anywhere)"],
    ],
  },
// ───────────────────────── 4-6 ─────────────────────────
  {
    id: "4-6",
    module: 4,
    title: "Database tiết kiệm: chọn dịch vụ và engine, serverless, capacity units, caching, backup và migration",
    mins: 30,
    goals: [
      "Chọn đúng loại database theo chi phí: relational (RDS, Aurora, Aurora Serverless) hay non-relational (DynamoDB…), row hay columnar, time series",
      "Tính và chọn capacity: ACU của Aurora Serverless, RCU/WCU của DynamoDB, on-demand hay provisioned + auto scaling, reserved hay Savings Plans",
      "Giảm tải database bằng caching (ElastiCache, DAX), read replica và RDS Proxy thay vì cứ nâng cấp instance",
      "Thiết kế backup và retention vừa đủ: automated backup, manual snapshot, AWS Backup, export sang S3, TTL",
      "Chọn cách migrate: homogeneous hay heterogeneous, AWS DMS, schema conversion, CDC; tắt database non-production khi không dùng"
    ],
    html: `
<h3>Hóa đơn database gồm những gì?</h3>
<p>Database thường là dòng đắt thứ hai trên hóa đơn AWS, chỉ sau compute. Muốn tối ưu, trước hết phải biết mình đang trả cho cái gì. Với database chạy trên instance (Amazon RDS, Aurora provisioned, ElastiCache node, Redshift provisioned), hóa đơn gồm các phần sau:</p>
<table><tr><th>Phần chi phí</th><th>Tính theo</th><th>Cách giảm thường gặp</th></tr>
<tr><td><b>Instance (compute)</b></td><td>Số giờ instance chạy, theo instance class; Multi-AZ thì trả thêm cho standby</td><td>Right-sizing, reserved DB instance / Database Savings Plans, tắt non-production, serverless</td></tr>
<tr><td><b>Storage và I/O</b></td><td>GB đã cấp phát mỗi tháng, Provisioned IOPS nếu có</td><td>Chọn đúng loại storage, xóa dữ liệu hết hạn, archive sang S3</td></tr>
<tr><td><b>Backup</b></td><td>GB backup và snapshot đang giữ</td><td>Retention vừa đủ, dọn manual snapshot cũ</td></tr>
<tr><td><b>Licence</b></td><td>Gộp trong giá giờ (License Included) hoặc tự mang (BYOL)</td><td>Chuyển sang engine open-source</td></tr>
<tr><td><b>Data transfer</b></td><td>GB đi ra Region khác hoặc internet (ví dụ cross-Region replica)</td><td>Chỉ replicate sang Region khác khi thật sự cần</td></tr></table>
<p>Với database serverless (DynamoDB, Aurora Serverless, Redshift Serverless), phần "instance" được thay bằng <b>đơn vị capacity bạn thật sự dùng</b>. Đây là ý chính của cả bài: <b>tải đều và đoán trước được</b> thì cấp phát cố định rồi mua cam kết; <b>tải thất thường hoặc hay nghỉ</b> thì trả theo mức dùng.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Database giống chiếc xe giao hàng của tiệm. Xe chạy kín lịch cả ngày thì mua xe (cấp phát cố định, mua cam kết 1–3 năm) là rẻ nhất. Xe mỗi tuần chỉ chạy vài chuyến thì gọi xe công nghệ, trả theo chuyến (serverless, on-demand). Còn nếu ngày nào shipper cũng chạy đi chạy lại lấy cùng một món, hãy để sẵn món đó ở quầy (cache) thay vì mua thêm xe.</p>
</div>

<h3>Relational hay non-relational: chọn dịch vụ theo dữ liệu và theo túi tiền</h3>
<p><b>Relational database</b> (cơ sở dữ liệu quan hệ) lưu dữ liệu trong bảng có schema cố định, hỗ trợ SQL, JOIN và transaction phức tạp. <b>Non-relational</b> (NoSQL) lưu key-value, document, graph…, schema linh hoạt, mở rộng ngang rất tốt nhưng không dành cho JOIN tùy ý. Chọn sai loại thì về sau phải trả giá bằng instance to hơn hoặc bằng việc viết lại ứng dụng.</p>
<table><tr><th>Dịch vụ</th><th>Loại</th><th>Chọn khi (góc nhìn chi phí)</th></tr>
<tr><td><b>Amazon RDS</b></td><td>Relational, chạy trên instance</td><td>Ứng dụng SQL thông thường, tải ổn định, muốn giữ nguyên engine (MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2). Rẻ và đơn giản cho tải vừa phải</td></tr>
<tr><td><b>Amazon Aurora</b></td><td>Relational, tương thích MySQL và PostgreSQL</td><td>Cần hiệu năng và độ sẵn sàng cao hơn RDS, nhiều reader dùng chung một lớp storage (storage luôn có 6 bản sao trên 3 AZ, không phải trả thêm instance để có độ bền dữ liệu)</td></tr>
<tr><td><b>Amazon Aurora Serverless</b></td><td>Relational, tự co giãn theo ACU</td><td>Tải thất thường, hay nghỉ, khó đoán: dev/test, ứng dụng nội bộ, ứng dụng mới</td></tr>
<tr><td><b>Amazon DynamoDB</b></td><td>NoSQL key-value và document, serverless</td><td>Truy cập theo key, quy mô lớn, độ trễ vài mili giây, không muốn quản lý instance; không có lưu lượng thì không mất tiền throughput (chế độ on-demand)</td></tr>
<tr><td><b>Amazon ElastiCache</b></td><td>In-memory (Valkey, Redis OSS, Memcached)</td><td>Cache và session, đặt trước database để giảm tải đọc</td></tr>
<tr><td><b>Amazon Redshift</b></td><td>Data warehouse, lưu theo cột (columnar)</td><td>Phân tích, báo cáo trên lượng dữ liệu lớn (OLAP)</td></tr>
<tr><td><b>Amazon DocumentDB</b></td><td>Document, tương thích MongoDB</td><td>Chuyển ứng dụng MongoDB lên dịch vụ managed mà ít sửa code</td></tr>
<tr><td><b>Amazon Keyspaces</b></td><td>Wide-column, tương thích Apache Cassandra</td><td>Chuyển workload Cassandra, không muốn vận hành cluster</td></tr>
<tr><td><b>Amazon Neptune</b></td><td>Graph</td><td>Dữ liệu nhiều quan hệ: mạng xã hội, gợi ý, phát hiện gian lận</td></tr></table>
<p><b>DynamoDB so với RDS</b> là cặp đề thi hỏi nhiều nhất. Dấu hiệu chọn DynamoDB: "key-value", "serverless", "single-digit millisecond", "unpredictable traffic", "no servers to manage", "scale to millions of requests". Dấu hiệu chọn RDS hoặc Aurora: "complex joins", "existing SQL application", "transactions across many tables", "minimal changes to the application".</p>

<h3>Chọn engine: MySQL hay PostgreSQL, open-source hay thương mại</h3>
<p>Trong RDS, giá giờ của instance phụ thuộc cả vào engine. Engine <b>open-source</b> (MySQL, PostgreSQL, MariaDB) không có phí licence. Engine <b>thương mại</b> (Oracle, SQL Server, Db2) có thêm licence, tùy engine mà theo mô hình <b>License Included</b> (phí licence gộp trong giá giờ, ví dụ RDS for SQL Server và RDS for Oracle) hoặc <b>Bring Your Own License – BYOL</b> (bạn mang licence đã mua, ví dụ RDS for Oracle). Vì vậy một hướng tối ưu chi phí lớn là chuyển từ engine thương mại sang MySQL hoặc PostgreSQL (hoặc Aurora tương thích hai engine này).</p>
<p><b>MySQL hay PostgreSQL?</b> Cả hai đều không tốn licence, nên tiêu chí quyết định là <b>ứng dụng đang nói "tiếng" nào</b>:</p>
<ul>
<li>Ứng dụng đã viết và kiểm thử trên MySQL → RDS for MySQL hoặc Aurora MySQL-Compatible. Đã viết trên PostgreSQL (hoặc cần extension, kiểu dữ liệu, cú pháp của PostgreSQL) → RDS for PostgreSQL hoặc Aurora PostgreSQL-Compatible. Đổi engine đồng nghĩa với sửa câu lệnh SQL và kiểm thử lại, tức là không còn "minimal changes".</li>
<li>Rời Oracle hay SQL Server để cắt licence: đích đến phổ biến là PostgreSQL hoặc Aurora PostgreSQL. Đây là <b>heterogeneous migration</b> (đổi engine), cần chuyển đổi schema (xem phần migration cuối bài).</li>
<li>Tự cài database trên EC2 cũng không tốn licence nếu là open-source, nhưng bạn phải tự lo backup, vá lỗi, failover. Đề thi có cụm "LEAST operational overhead" thì dịch vụ managed (RDS, Aurora) thắng.</li>
</ul>

<h3>Serverless và capacity units: ACU, RCU, WCU</h3>
<p><b>Aurora Serverless</b> (thế hệ hiện tại là Aurora Serverless v2) đo capacity bằng <b>ACU – Aurora capacity unit</b>. Mỗi ACU là khoảng 2 GiB bộ nhớ cùng CPU và network tương ứng. Bạn đặt khoảng capacity tối thiểu và tối đa cho cluster; Aurora tự tăng giảm từng bước nhỏ, nhỏ nhất là 0,5 ACU, và tính tiền theo ACU-giờ đang dùng. Ở các phiên bản engine gần đây, capacity tối thiểu có thể đặt bằng <b>0 ACU</b>: khi không có tải, instance tự tạm dừng (auto-pause) và chạy lại khi có kết nối, lúc tạm dừng bạn không trả tiền compute (storage vẫn tính). Lần kết nối đầu sau khi tạm dừng sẽ chậm hơn, nên cách này hợp với dev/test và ứng dụng ít dùng. Tải ổn định 24/7 thì Aurora provisioned kèm cam kết thường rẻ hơn.</p>
<p><b>DynamoDB</b> có hai capacity mode:</p>
<table><tr><th></th><th>On-demand (mặc định)</th><th>Provisioned (kèm auto scaling)</th></tr>
<tr><td><b>Cách tính tiền</b></td><td>Theo từng request đọc và ghi (pay-per-request); không có lưu lượng thì không tốn tiền throughput</td><td>Theo số RCU và WCU đã cấp phát mỗi giờ, dù dùng hết hay không</td></tr>
<tr><td><b>Hợp với</b></td><td>Ứng dụng mới, lưu lượng khó đoán, tăng vọt thất thường, bảng hay nghỉ</td><td>Lưu lượng ổn định hoặc đoán trước được; rẻ hơn khi tỉ lệ sử dụng cao</td></tr>
<tr><td><b>Quản lý capacity</b></td><td>Không cần</td><td>Đặt min, max và target utilization; auto scaling tự chỉnh, tải giảm thì giảm capacity để không trả cho phần thừa</td></tr>
<tr><td><b>Giảm giá cam kết</b></td><td>Không có reserved capacity</td><td>Reserved capacity (bảng Standard), cam kết 1 năm, một số Region có 3 năm</td></tr></table>
<p>Cách tính <b>capacity unit</b> (đề thi có thể bắt tính):</p>
<ul>
<li><b>1 RCU</b> (read capacity unit) = 1 lần đọc <b>strongly consistent</b> mỗi giây, hoặc 2 lần đọc <b>eventually consistent</b> mỗi giây, cho item tối đa <b>4 KB</b>. Item lớn hơn thì chia cho 4 KB rồi làm tròn lên.</li>
<li><b>1 WCU</b> (write capacity unit) = 1 lần ghi mỗi giây cho item tối đa <b>1 KB</b>. Item lớn hơn thì làm tròn lên theo từng 1 KB.</li>
<li>Ví dụ: đọc strongly consistent 100 item/giây, mỗi item 6 KB → 6/4 làm tròn lên 2 → <b>200 RCU</b>. Nếu chấp nhận eventually consistent thì chỉ cần <b>100 RCU</b>: giảm một nửa chi phí đọc mà không cần đổi gì khác. Ghi 50 item/giây, mỗi item 1,5 KB → làm tròn lên 2 → <b>100 WCU</b>.</li>
</ul>
<p>Hai tính năng tiết kiệm nữa của DynamoDB:</p>
<ul>
<li><b>Table class</b>: <b>DynamoDB Standard</b> là mặc định, hợp với đa số workload. <b>DynamoDB Standard-IA</b> (Standard-Infrequent Access) dành cho bảng mà <b>storage là chi phí chính</b>, tức dữ liệu ít truy cập như log ứng dụng, lịch sử đơn hàng cũ. Đổi table class được bất cứ lúc nào, không phải tạo lại bảng. Lưu ý reserved capacity không áp dụng cho bảng Standard-IA.</li>
<li><b>TTL (Time to Live)</b>: đặt một thuộc tính chứa thời điểm hết hạn cho từng item; DynamoDB tự xóa item hết hạn trong vòng vài ngày và <b>không tiêu tốn write throughput</b>. Đây là cách rẻ nhất để dọn session, log, dữ liệu tạm, thay cho việc tự viết job quét và xóa.</li>
</ul>

<h3>Trả tiền đúng lúc: cam kết cho production, tắt non-production</h3>
<p><b>Production chạy 24/7 và ổn định</b> thì mua cam kết:</p>
<table><tr><th>Lựa chọn</th><th>Cam kết</th><th>Điểm cần nhớ</th></tr>
<tr><td><b>RDS reserved DB instance</b> (Aurora cũng có)</td><td>1 hoặc 3 năm; No Upfront, Partial Upfront hoặc All Upfront (No Upfront chỉ có kỳ hạn 1 năm)</td><td>Là giảm giá trên hóa đơn, không phải một instance vật lý. Gắn với Region, engine, instance type, licence. Chỉ giảm tiền giờ instance, không giảm storage, backup, I/O. Không hủy được. Size-flexible trong cùng họ instance với MySQL, MariaDB, PostgreSQL, Db2, Oracle BYOL; không áp dụng cho SQL Server và Oracle License Included. Một reservation dùng được cho cả Single-AZ lẫn Multi-AZ (Multi-AZ tính gấp đôi đơn vị)</td></tr>
<tr><td><b>Database Savings Plans</b></td><td>Cam kết một mức chi mỗi giờ</td><td>Giảm tới 35%, áp dụng cho Aurora, RDS, DynamoDB, ElastiCache, DocumentDB, Neptune, Keyspaces, DMS… bất kể engine, họ instance, size, AZ hay Region (với các thế hệ instance mới nhất), tính cả mức dùng serverless. Hợp khi bạn sắp đổi engine, đổi Region hoặc chuyển từ RDS sang DynamoDB</td></tr>
<tr><td><b>DynamoDB reserved capacity</b></td><td>1 năm (một số Region có 3 năm)</td><td>Chỉ cho bảng provisioned dùng table class Standard; mua theo lô 100 RCU hoặc 100 WCU; không áp dụng cho on-demand hay Standard-IA</td></tr></table>
<p><b>Non-production</b> (dev, test, training) thường chỉ dùng trong giờ làm việc. Đừng mua cam kết cho chúng, hãy <b>tắt khi không dùng</b>:</p>
<ul>
<li><b>RDS DB instance</b>: stop được tối đa <b>7 ngày liên tiếp</b>; sau 7 ngày RDS tự start lại để instance không bị lỡ bảo trì. Trong lúc stop, bạn không trả tiền giờ instance nhưng <b>vẫn trả storage đã cấp phát (kể cả Provisioned IOPS) và backup</b>. Không stop được instance đang có read replica hoặc chính nó là read replica.</li>
<li><b>Aurora DB cluster</b>: stop cả cluster, cũng tối đa 7 ngày rồi tự start; lúc stop chỉ trả storage và backup.</li>
<li><b>Redshift provisioned cluster</b>: pause và resume, có thể đặt lịch. Khi pause, tiền compute on-demand dừng, chỉ còn tiền storage.</li>
<li>Muốn tắt theo lịch (ví dụ 19h tắt, 8h bật, nghỉ cuối tuần): dùng lịch của Amazon EventBridge gọi API stop và start. Muốn không phải lo lịch: dùng Aurora Serverless với capacity tối thiểu 0 ACU.</li>
</ul>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Minh rà hóa đơn database của BánhNgon và thấy ba chỗ lãng phí. Một: cluster Aurora PostgreSQL của môi trường test chạy suốt đêm và cuối tuần dù không ai dùng. Cậu chuyển nó sang Aurora Serverless với capacity tối thiểu 0 ACU, hết giờ làm là cluster tự tạm dừng. Hai: bảng DynamoDB lưu giỏ hàng có lưu lượng rất đều nhưng đang để on-demand. Cậu chuyển sang provisioned kèm auto scaling. Ba: database đơn hàng production (RDS for PostgreSQL, Multi-AZ) đã chạy ổn định hai năm ở giá on-demand. Vì BánhNgon định chuyển nó sang Aurora trong năm tới, Minh chọn Database Savings Plans thay cho reserved DB instance, để mức giảm giá đi theo khi đổi engine.</p>
</div>

<h3>Caching và read replica: giảm tải đọc trước khi nghĩ tới instance to hơn</h3>
<p>Phần lớn ứng dụng web đọc nhiều hơn ghi rất nhiều, và hay đọc lặp lại cùng một dữ liệu. Nâng instance class (vertical scaling) là cách đắt nhất để xử lý tải đọc. Có ba cách rẻ hơn.</p>
<p><b>1. Amazon ElastiCache</b> đặt giữa ứng dụng và database, giữ kết quả truy vấn hay dùng trong bộ nhớ. Hai chiến lược cache cần thuộc:</p>
<table><tr><th>Chiến lược</th><th>Cách chạy</th><th>Ưu điểm</th><th>Nhược điểm</th></tr>
<tr><td><b>Lazy loading</b> (cache-aside)</td><td>Đọc cache trước; cache miss thì đọc database rồi ghi kết quả vào cache</td><td>Chỉ cache dữ liệu có người hỏi; node cache hỏng thì ứng dụng vẫn chạy (chậm hơn)</td><td>Cache miss tốn 3 bước; dữ liệu có thể cũ (stale)</td></tr>
<tr><td><b>Write-through</b></td><td>Mỗi lần ghi database thì ghi luôn vào cache</td><td>Dữ liệu trong cache luôn mới</td><td>Mỗi lần ghi tốn thêm một bước; cache chứa cả dữ liệu không ai đọc; node mới thì thiếu dữ liệu</td></tr></table>
<p>Thực tế thường kết hợp cả hai và thêm <b>TTL</b> cho mỗi key, để dữ liệu không cũ quá lâu và cache không phình ra.</p>
<div class="flow"><span>Ứng dụng</span><span>Đọc cache (ElastiCache)</span><span>Cache miss: đọc database</span><span>Ghi lại vào cache kèm TTL</span></div>
<p><b>2. DynamoDB Accelerator (DAX)</b> là cache in-memory dành riêng cho DynamoDB, tương thích API của DynamoDB nên chỉ cần sửa ứng dụng rất ít. DAX đưa thời gian đọc eventually consistent từ vài mili giây xuống micro giây, và với workload đọc nhiều hoặc đọc lặp lại cùng key thì giúp tiết kiệm vì <b>không phải cấp phát thừa RCU</b>. DAX không hợp với ứng dụng cần strongly consistent read hoặc ghi nhiều.</p>
<p><b>3. Read replica</b>: bản sao chỉ đọc, nhận dữ liệu từ primary theo kiểu bất đồng bộ. Dùng để tách truy vấn báo cáo và tải đọc khỏi primary. Với Aurora, các reader dùng chung storage với writer và một cluster có thể có tới 15 reader.</p>
<table><tr><th></th><th>Multi-AZ (DB instance deployment)</th><th>Read replica</th></tr>
<tr><td><b>Mục đích</b></td><td>High availability, tự failover</td><td>Mở rộng tải đọc, báo cáo</td></tr>
<tr><td><b>Replication</b></td><td>Đồng bộ (synchronous) sang standby ở AZ khác</td><td>Bất đồng bộ (asynchronous)</td></tr>
<tr><td><b>Phục vụ truy vấn đọc?</b></td><td>Không. Standby không nhận traffic đọc</td><td>Có</td></tr>
<tr><td><b>Chi phí</b></td><td>Trả thêm cho standby dù nó không phục vụ truy vấn</td><td>Trả theo từng replica; có thể dùng instance class nhỏ hơn primary</td></tr></table>
<p>Hệ quả về chi phí: môi trường <b>dev/test không cần Multi-AZ</b> (Single-AZ là đủ). Production cần HA thì bật Multi-AZ, nhưng đừng trông chờ standby gánh báo cáo. Và replica nào không còn ai đọc thì xóa đi.</p>

<h3>Kết nối database và RDS Proxy</h3>
<p>Mỗi kết nối mở tới database đều tốn bộ nhớ và CPU của instance. Ứng dụng mở quá nhiều kết nối ngắn (điển hình là hàng trăm Lambda function chạy song song, mỗi function tự mở kết nối) sẽ gây lỗi "too many connections". Nhiều đội xử lý bằng cách nâng instance lên class lớn hơn <b>chỉ để chứa kết nối</b>, một kiểu lãng phí rất phổ biến.</p>
<p><b>Amazon RDS Proxy</b> là proxy managed đứng giữa ứng dụng và RDS hoặc Aurora. Proxy giữ một <b>connection pool</b> và cho nhiều kết nối của ứng dụng dùng chung một số ít kết nối tới database. Nhờ đó tránh được chi phí bộ nhớ và CPU của việc mở kết nối mới liên tục; khi quá tải, proxy xếp hàng hoặc điều tiết kết nối thay vì để database sập. Khi failover, proxy tự nối sang standby và giữ kết nối phía ứng dụng. Đa số ứng dụng dùng được proxy mà không cần sửa code, chỉ đổi endpoint. Proxy phải nằm cùng VPC với database.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>Standby của Multi-AZ không đọc được.</b> Đề hỏi "giảm tải báo cáo cho primary" → read replica, không phải bật Multi-AZ. (Multi-AZ DB cluster với 2 standby đọc được là một kiểu triển khai khác.)</li>
<li><b>Stop RDS không phải là hết tiền, cũng không phải mãi mãi.</b> Vẫn trả storage và backup; sau 7 ngày instance tự chạy lại. Môi trường bỏ hẳn thì chụp snapshot cuối rồi xóa instance.</li>
<li><b>Reserved DB instance không linh hoạt như Savings Plans.</b> Đổi engine hoặc Region là mất giảm giá. Sắp modernize thì nghĩ tới Database Savings Plans.</li>
<li><b>On-demand không phải lúc nào cũng rẻ.</b> DynamoDB on-demand tiện cho tải khó đoán, nhưng tải đều và cao thì provisioned kèm auto scaling (và reserved capacity) rẻ hơn.</li>
<li><b>Automated backup tối đa 35 ngày.</b> Cần giữ nhiều năm thì dùng manual snapshot, AWS Backup hoặc export sang S3. Tăng retention quá mức cần thiết là trả thừa tiền backup storage.</li>
<li><b>AWS Application Migration Service không phải công cụ migrate database.</b> Nó sao chép cả máy chủ (rehost) lên EC2. Chuyển dữ liệu database sang RDS, Aurora, DynamoDB, Redshift là việc của AWS DMS.</li>
</ul>
</div>

<h3>Backup, snapshot và data retention</h3>
<p>Backup là bảo hiểm, và bảo hiểm cũng tốn tiền: mỗi GB backup hay snapshot đang giữ đều bị tính phí. Thiết kế đúng là giữ <b>đủ</b> để đáp ứng RPO và quy định, không giữ thừa.</p>
<table><tr><th>Cơ chế</th><th>Đặc điểm</th><th>Dùng khi</th></tr>
<tr><td><b>Automated backup</b> của RDS</td><td>Retention của DB instance đặt từ <b>0 đến 35 ngày</b> (0 = tắt automated backup). Tạo bằng console thì mặc định 7 ngày; tạo bằng API hoặc CLI mà không chỉ định thì mặc định 1 ngày. Kèm transaction log để point-in-time recovery trong khoảng retention</td><td>Khôi phục vận hành hằng ngày</td></tr>
<tr><td><b>Manual snapshot</b></td><td>Không bị ràng buộc bởi backup retention period và <b>không tự hết hạn</b>: giữ tới khi bạn xóa, nên phải có quy trình dọn</td><td>Trước khi nâng cấp, giữ lâu hơn 35 ngày, chụp lần cuối trước khi xóa database</td></tr>
<tr><td><b>AWS Backup</b></td><td>Backup plan tập trung cho nhiều dịch vụ (RDS, Aurora, DynamoDB, EBS, EFS…): đặt tần suất và thời gian giữ ở một nơi, áp dụng theo tag</td><td>Chính sách backup thống nhất, giữ dài hạn theo quy định, nhiều tài khoản</td></tr>
<tr><td><b>Export snapshot sang Amazon S3</b></td><td>AWS khuyến nghị cách này cho backup rất dài hạn của MariaDB, MySQL, PostgreSQL; dữ liệu trên S3 có thể áp lifecycle xuống các lớp lưu trữ rẻ hơn và truy vấn bằng Athena</td><td>Lưu trữ nhiều năm với giá thấp, phân tích dữ liệu cũ</td></tr></table>
<p><b>Snapshot frequency</b> (tần suất chụp) là bài toán đánh đổi: chụp càng dày và giữ càng lâu thì RPO càng tốt nhưng càng tốn storage. Mẫu thường gặp: automated backup giữ 7 ngày cho vận hành, thêm bản hằng tháng giữ theo quy định bằng AWS Backup. Dev/test để retention ngắn; dữ liệu test tạo lại được thì có thể không cần backup.</p>
<p><b>Data retention policy</b> (chính sách lưu giữ dữ liệu) áp dụng cho cả dữ liệu đang nằm trong database: dữ liệu cũ nằm trong bảng làm tăng storage, làm truy vấn chậm đi và kéo theo nhu cầu instance to hơn. Cách xử lý: DynamoDB TTL cho item hết hạn; chuyển bảng lịch sử ít đọc sang table class Standard-IA; archive dữ liệu cũ của database quan hệ sang S3 rồi xóa khỏi database; với Redshift, giữ dữ liệu "nóng" trong cluster và để dữ liệu "lạnh" trên S3.</p>

<h3>Chọn database theo định dạng dữ liệu: columnar và time series</h3>
<p><b>Row-based</b> (lưu theo hàng) là cách RDS và Aurora lưu dữ liệu: tối ưu cho OLTP, nơi mỗi giao dịch đọc và ghi trọn vài bản ghi. <b>Columnar</b> (lưu theo cột) là cách <b>Amazon Redshift</b> lưu: truy vấn phân tích thường chỉ đọc vài cột trên rất nhiều hàng, nên lưu theo cột giảm mạnh lượng disk I/O và nén tốt hơn. Chạy báo cáo tổng hợp hàng tỷ dòng trên RDS thì phải mua instance rất lớn; cùng việc đó trên Redshift rẻ và nhanh hơn nhiều.</p>
<ul>
<li><b>Redshift provisioned</b>: cluster chạy liên tục, hợp với tải phân tích đều; cluster chỉ dùng theo giờ thì pause và resume theo lịch.</li>
<li><b>Redshift Serverless</b>: tự cấp phát và co giãn capacity, chỉ trả tiền khi data warehouse đang được dùng; hợp với phân tích thất thường, không muốn quản lý cluster.</li>
<li>Truy vấn ad-hoc, thỉnh thoảng mới chạy, trên file nằm sẵn ở S3: Amazon Athena (trả theo lượng dữ liệu quét) có thể rẻ hơn dựng data warehouse. File dạng cột như Parquet giúp quét ít dữ liệu hơn.</li>
</ul>
<p><b>Time series</b> (chuỗi thời gian) là dữ liệu gắn mốc thời gian, ghi liên tục và hầu như không sửa: số đo cảm biến, metric, log sự kiện. Database chuyên cho loại này tối ưu cho việc ghi liên tục, truy vấn theo khoảng thời gian và tự áp chính sách retention cho dữ liệu cũ. Trên AWS đó là <b>Amazon Timestream</b>; dịch vụ này không nằm trong danh sách in-scope của SAA-C03 nên chỉ cần biết tên và công dụng. Với các dịch vụ trong phạm vi thi, dữ liệu time series thường được lưu ở DynamoDB (partition key là thiết bị, sort key là thời gian, TTL xóa dữ liệu cũ) hoặc đưa vào S3 và Redshift để phân tích. Điều cần tránh là nhồi hàng tỷ điểm đo vào một bảng RDS rồi nâng instance mãi.</p>

<h3>Migration: homogeneous, heterogeneous, AWS DMS và schema conversion</h3>
<p>Đưa database lên AWS, hoặc đổi sang engine rẻ hơn, có hai kiểu:</p>
<table><tr><th></th><th>Homogeneous migration</th><th>Heterogeneous migration</th></tr>
<tr><td><b>Nghĩa là</b></td><td>Cùng engine ở nguồn và đích (MySQL → RDS for MySQL, PostgreSQL → Aurora PostgreSQL)</td><td>Khác engine (Oracle → Aurora PostgreSQL, SQL Server → MySQL)</td></tr>
<tr><td><b>Schema</b></td><td>Giữ nguyên, không cần chuyển đổi</td><td>Phải chuyển đổi schema và code (stored procedure, function…) trước</td></tr>
<tr><td><b>Công cụ</b></td><td>AWS DMS (tính năng homogeneous data migrations dùng công cụ gốc của engine, chạy serverless), hoặc công cụ gốc như dump và restore</td><td><b>AWS SCT</b> hoặc <b>DMS Schema Conversion</b> để chuyển schema, rồi <b>AWS DMS</b> để chuyển dữ liệu</td></tr>
<tr><td><b>Động lực chi phí</b></td><td>Bỏ việc tự vận hành, dùng dịch vụ managed</td><td>Bỏ licence thương mại</td></tr></table>
<p><b>AWS Database Migration Service (AWS DMS)</b> chuyển dữ liệu giữa database quan hệ, data warehouse, NoSQL và các kho dữ liệu khác (kể cả đích là S3, DynamoDB, Redshift). DMS làm được migration một lần (full load) hoặc <b>ongoing replication</b>, còn gọi là <b>change data capture (CDC)</b>: đọc thay đổi từ transaction log của nguồn và áp sang đích. Kiểu task <b>full load plus CDC</b> chép dữ liệu hiện có rồi tiếp tục đồng bộ thay đổi, nhờ vậy database nguồn vẫn phục vụ trong lúc migrate và thời gian dừng lúc cutover rất ngắn. CDC không phải replication thời gian thực: độ trễ có thể vài phút. DMS tính tiền theo kiểu pay-as-you-go, chỉ trả cho tài nguyên trong lúc dùng, nên migrate xong hãy xóa tài nguyên replication.</p>
<p><b>AWS Schema Conversion Tool (AWS SCT)</b> là ứng dụng tải về máy, chuyển schema từ engine này sang engine khác (đích là RDS, Aurora, Redshift…) và chỉ ra phần nào phải sửa tay. <b>DMS Schema Conversion</b> là tính năng tương tự nằm ngay trong DMS, không cần cài đặt.</p>
<div class="flow"><span>Oracle on-premises</span><span>SCT / DMS Schema Conversion: chuyển schema</span><span>DMS: full load</span><span>DMS: CDC đồng bộ thay đổi</span><span>Cutover sang Aurora PostgreSQL</span></div>
<p>Hai dịch vụ migration khác trong phạm vi thi, đừng nhầm với DMS:</p>
<ul>
<li><b>AWS Application Migration Service</b> (nay AWS gọi là <b>AWS Transform MGN</b>): rehost, tức lift-and-shift, <b>cả máy chủ</b> vật lý, ảo hoặc cloud sang EC2 bằng replication liên tục ở mức block. Dùng nó cho database server thì kết quả vẫn là database tự quản trên EC2, không phải RDS.</li>
<li><b>AWS Application Discovery Service</b>: thu thập cấu hình, mức sử dụng và quan hệ phụ thuộc của máy chủ on-premises để <b>lập kế hoạch</b> migrate, bằng Agentless Collector cho VMware hoặc Discovery Agent cài trên từng máy; dữ liệu xem trong AWS Migration Hub. Cả hai dịch vụ hiện không còn mở cho khách hàng mới và sẽ ngừng hẳn ngày 31/3/2027, AWS hướng sang AWS Transform, nhưng tên vẫn nằm trong exam guide.</li>
</ul>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul>
<li>"Unpredictable / spiky traffic", "new application", DynamoDB → <b>on-demand capacity mode</b>. "Steady, predictable" → <b>provisioned + auto scaling</b> (thêm reserved capacity).</li>
<li>"Infrequently used", "idle most of the time", relational → <b>Aurora Serverless</b> (tự co về 0 ACU). Dev/test RDS chỉ dùng giờ hành chính → <b>stop/start theo lịch</b>.</li>
<li>"Production database 24/7 for 1–3 years" → <b>reserved DB instances</b>; "sẽ đổi engine / Region / dịch vụ" → <b>Database Savings Plans</b>.</li>
<li>"Repeated identical queries", "read-heavy", "reduce load on the database" → <b>ElastiCache</b> (lazy loading + TTL). Bảng DynamoDB cần "microsecond" → <b>DAX</b>.</li>
<li>"Reporting queries slow down the primary" → <b>read replica</b>. "Automatic failover / high availability" → <b>Multi-AZ</b>.</li>
<li>"Too many connections", "Lambda + RDS", "connection pooling" → <b>RDS Proxy</b>.</li>
<li>"Expire items automatically", "delete old sessions at no extra cost" → <b>DynamoDB TTL</b>. "Rarely accessed table, storage dominates" → <b>Standard-IA table class</b>.</li>
<li>"Retain backups longer than 35 days", "7 years" → <b>AWS Backup / manual snapshot / export to S3</b>.</li>
<li>"Analytics / OLAP / columnar / data warehouse" → <b>Redshift</b>; dùng thất thường → <b>Redshift Serverless</b> hoặc pause cluster.</li>
<li>"Oracle → Aurora PostgreSQL", "different engine" → <b>AWS SCT (hoặc DMS Schema Conversion) + AWS DMS</b>. "Minimal downtime", "source stays online" → <b>DMS full load + CDC</b>.</li>
</ul>
</div>
`,
    summary: [
      "Tải đều và đoán được: cấp phát cố định rồi mua cam kết (reserved DB instance, Database Savings Plans, DynamoDB reserved capacity). Tải thất thường hoặc hay nghỉ: serverless và on-demand (Aurora Serverless, DynamoDB on-demand, Redshift Serverless).",
      "1 RCU = 1 lần đọc strongly consistent (hoặc 2 lần eventually consistent) mỗi giây cho item tối đa 4 KB; 1 WCU = 1 lần ghi mỗi giây cho item tối đa 1 KB; 1 ACU của Aurora Serverless là khoảng 2 GiB bộ nhớ.",
      "Giảm tải đọc bằng cache (ElastiCache lazy loading, write-through, TTL; DAX cho DynamoDB) và read replica trước khi nâng instance; standby của Multi-AZ không phục vụ truy vấn đọc; RDS Proxy gom kết nối.",
      "Engine open-source (MySQL, PostgreSQL) không tốn licence; chọn theo engine mà ứng dụng đang dùng để ít sửa code; rời Oracle hoặc SQL Server là heterogeneous migration: SCT hoặc DMS Schema Conversion rồi DMS.",
      "Automated backup của RDS giữ 0–35 ngày; manual snapshot không tự hết hạn; giữ dài hạn bằng AWS Backup hoặc export sang S3; dọn dữ liệu hết hạn bằng DynamoDB TTL, bảng ít đọc dùng Standard-IA.",
      "Non-production: stop RDS hoặc Aurora (tối đa 7 ngày, vẫn trả storage và backup), pause Redshift, dùng Single-AZ, không mua cam kết.",
      "Phân tích trên dữ liệu lớn dùng Redshift (columnar) thay vì nâng RDS; DMS full load + CDC cho migration ít downtime; Application Migration Service là rehost máy chủ, không phải migrate database."
    ],
    terms: [
      ["capacity unit (RCU / WCU / ACU)", "đơn vị đo công suất đọc, ghi của DynamoDB và công suất của Aurora Serverless"],
      ["on-demand capacity mode", "chế độ DynamoDB trả tiền theo từng request, không cần lập kế hoạch công suất"],
      ["provisioned capacity", "công suất cấp phát sẵn, trả tiền theo giờ dù dùng hết hay không"],
      ["reserved DB instance", "cam kết 1 hoặc 3 năm để được giảm giá giờ instance database"],
      ["lazy loading", "chỉ nạp dữ liệu vào cache khi có yêu cầu và cache chưa có (cache miss)"],
      ["write-through", "ghi vào cache mỗi lần ghi database để cache luôn mới"],
      ["read replica", "bản sao chỉ đọc, replication bất đồng bộ, dùng để chia tải đọc"],
      ["connection pooling", "dùng chung một nhóm kết nối database cho nhiều client (RDS Proxy)"],
      ["backup retention period", "số ngày giữ automated backup (RDS: 0–35 ngày)"],
      ["columnar storage", "lưu dữ liệu theo cột, tối ưu cho truy vấn phân tích (Redshift)"],
      ["heterogeneous migration", "migrate sang engine khác, cần chuyển đổi schema"],
      ["change data capture (CDC)", "bắt và sao chép liên tục các thay đổi từ database nguồn sang đích"]
    ]
  },
// ───────────────────────── 4-7 ─────────────────────────
  {
    id: "4-7",
    module: 4,
    title: "Mạng tiết kiệm (1): NAT gateway, VPC endpoints và chi phí data transfer",
    mins: 25,
    goals: [
      "Đọc được hóa đơn mạng: phần nào tính theo giờ, phần nào tính theo GB, phần nào miễn phí",
      "So sánh chi phí NAT gateway với NAT instance, và chọn giữa một NAT gateway dùng chung hay mỗi AZ một NAT gateway",
      "Dùng gateway endpoint (S3, DynamoDB) và interface endpoint (PrivateLink) đúng chỗ để giảm tiền NAT",
      "Thuộc các quy tắc tính tiền data transfer: internet, cùng AZ, AZ sang AZ, Region sang Region, private IP và public IP, AWS origin tới CloudFront",
      "Rà soát một workload đang chạy để tìm chỗ tối ưu chi phí mạng"
    ],
    html: `
<h3>Hóa đơn mạng gồm những gì?</h3>
<p>Chi phí mạng là phần khó thấy nhất trên hóa đơn AWS: nó không nằm ở một dịch vụ mà rải rác trong EC2, VPC, S3, CloudFront… dưới các dòng <b>data transfer</b> (truyền dữ liệu) và <b>data processing</b> (xử lý dữ liệu). Muốn tối ưu, hãy tách hóa đơn mạng thành ba loại:</p>
<table><tr><th>Loại chi phí</th><th>Ví dụ</th><th>Cách giảm</th></tr>
<tr><td><b>Tính theo giờ</b> (có là mất tiền, dù không có lưu lượng)</td><td>NAT gateway, interface endpoint (mỗi AZ), Transit Gateway attachment, load balancer, VPN connection, cổng Direct Connect, public IPv4 address</td><td>Bớt số lượng: dùng chung, gộp lại, xóa cái không dùng</td></tr>
<tr><td><b>Tính theo GB xử lý</b></td><td>NAT gateway, interface endpoint, Transit Gateway</td><td>Cho lưu lượng đi đường khác không tính phí xử lý (gateway endpoint, VPC peering)</td></tr>
<tr><td><b>Tính theo GB truyền đi</b> (data transfer)</td><td>Ra internet, sang AZ khác, sang Region khác</td><td>Giữ lưu lượng trong cùng AZ hoặc cùng Region, dùng private IP, đưa nội dung ra CloudFront</td></tr></table>
<p>Bài này lo phần bên trong VPC và các quy tắc data transfer. Bài 4-8 lo phần kết nối ra ngoài: Direct Connect, VPN, Transit Gateway, CloudFront, DNS và throttling.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Hãy coi dữ liệu như hàng hóa của tiệm bánh. Hàng <b>nhập về kho</b> thì không ai thu phí (data transfer in từ internet miễn phí). Hàng chuyển <b>trong cùng một tòa nhà</b> cũng miễn phí (cùng AZ, dùng private IP). Chuyển <b>sang tòa nhà khác trong thành phố</b> thì mất phí xe (AZ sang AZ). Chuyển <b>đi tỉnh khác</b> hoặc <b>giao cho khách</b> thì phí cao hơn (Region sang Region, ra internet). Còn NAT gateway giống trạm cân: xe nào đi qua cũng bị thu phí theo cân nặng, kể cả khi điểm đến ở ngay bên cạnh.</p>
</div>

<h3>NAT gateway tính tiền thế nào?</h3>
<p><b>NAT gateway</b> cho instance trong private subnet đi ra ngoài (internet hoặc dịch vụ AWS) mà bên ngoài không chủ động kết nối vào được. Nó tính tiền theo <b>hai chiều đo</b>: mỗi giờ NAT gateway tồn tại, và mỗi GB dữ liệu nó xử lý. Phần "mỗi GB xử lý" tính cho mọi lưu lượng đi qua, kể cả lưu lượng tới S3 hay DynamoDB trong cùng Region. Ngoài ra bạn vẫn trả tiền data transfer thông thường (ví dụ ra internet) cho chính lưu lượng đó.</p>
<p>Một NAT gateway hỗ trợ băng thông 5 Gbps và tự mở rộng tới 100 Gbps, do AWS quản lý, bạn không phải chọn kích cỡ. Vì vậy hóa đơn NAT gateway lớn thường không phải do "giá giờ" mà do <b>quá nhiều GB đi qua nó</b>. Ba nguồn hay gặp: tải image container và bản vá từ internet, ghi log hoặc backup lên S3, và gọi API của các dịch vụ AWS (ECR, CloudWatch, SQS…) từ private subnet.</p>
<div class="flow"><span>EC2 trong private subnet</span><span>NAT gateway (tính giờ + GB xử lý)</span><span>Internet gateway</span><span>Internet hoặc dịch vụ AWS</span></div>

<h3>NAT instance so với NAT gateway</h3>
<p><b>NAT instance</b> là một EC2 instance bạn tự cấu hình để làm NAT. AWS khuyên dùng NAT gateway vì sẵn sàng cao hơn, băng thông tốt hơn và ít công quản trị hơn. Tuy vậy đề thi vẫn hỏi cặp này dưới góc nhìn chi phí.</p>
<table><tr><th>Tiêu chí</th><th>NAT gateway</th><th>NAT instance</th></tr>
<tr><td>Tính tiền</td><td>Theo số NAT gateway, thời gian dùng và <b>lượng dữ liệu đi qua</b></td><td>Theo số instance, thời gian dùng, <b>instance type và size</b>; không có phí xử lý theo GB</td></tr>
<tr><td>Sẵn sàng</td><td>Có dự phòng sẵn trong AZ của nó</td><td>Tự viết script failover giữa các instance</td></tr>
<tr><td>Băng thông</td><td>Tự mở rộng tới 100 Gbps</td><td>Phụ thuộc instance type</td></tr>
<tr><td>Bảo trì</td><td>AWS quản lý</td><td>Bạn tự vá OS, cập nhật phần mềm</td></tr>
<tr><td>Security group</td><td>Không gắn được</td><td>Gắn được</td></tr>
<tr><td>Port forwarding, làm bastion</td><td>Không hỗ trợ</td><td>Làm được</td></tr></table>
<p>Cách chọn: yêu cầu có "highly available", "least operational overhead", "managed" thì chọn <b>NAT gateway</b>. NAT instance chỉ hợp khi đề nói rõ lưu lượng rất nhỏ, môi trường dev/test, ưu tiên chi phí thấp nhất và chấp nhận tự quản lý, gián đoạn. Một instance nhỏ chạy theo giờ có thể rẻ hơn NAT gateway, nhưng bạn đổi tiền lấy công vận hành.</p>

<h3>Một NAT gateway dùng chung hay mỗi AZ một cái?</h3>
<p>Mỗi NAT gateway (loại zonal thông thường) được tạo trong <b>một AZ cụ thể</b> và có dự phòng bên trong AZ đó. Nếu tài nguyên ở nhiều AZ dùng chung một NAT gateway và AZ của NAT gateway gặp sự cố, tài nguyên ở các AZ còn lại mất đường ra internet. Vì vậy AWS khuyên tạo NAT gateway ở mỗi AZ và cho route table của từng AZ trỏ vào NAT gateway cùng AZ.</p>
<table><tr><th></th><th>Một NAT gateway dùng chung</th><th>Mỗi AZ một NAT gateway</th></tr>
<tr><td>Phí theo giờ</td><td>Thấp nhất (một cái)</td><td>Nhân theo số AZ</td></tr>
<tr><td>Phí data transfer giữa các AZ</td><td>Có: instance ở AZ khác phải gửi lưu lượng sang AZ của NAT gateway</td><td>Không: lưu lượng ở lại trong AZ</td></tr>
<tr><td>Khi một AZ hỏng</td><td>Nếu đó là AZ chứa NAT gateway, cả hệ thống mất đường ra internet</td><td>Chỉ AZ hỏng bị ảnh hưởng</td></tr>
<tr><td>Hợp với</td><td>Dev/test, non-production, lưu lượng ra ngoài ít</td><td>Production cần highly available, hoặc lưu lượng qua NAT lớn</td></tr></table>
<p>Điểm dễ bỏ sót: với lưu lượng lớn, phí data transfer giữa các AZ của mô hình dùng chung có thể vượt cả tiền giờ của NAT gateway thứ hai. Tài liệu AWS nêu đúng hai cách giảm phí này: đặt tài nguyên cùng AZ với NAT gateway, hoặc tạo NAT gateway ở mỗi AZ có tài nguyên.</p>
<p>AWS hiện có thêm <b>regional NAT gateway</b>: một NAT gateway duy nhất tự mở rộng và thu hẹp qua các AZ theo nơi workload đang chạy, không cần public subnet để đặt nó. Trong đề thi, cách diễn đạt theo exam guide vẫn là "a single shared NAT gateway" so với "NAT gateways for each AZ".</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hệ thống đặt bánh của BánhNgon chạy ECS trên private subnet ở ba AZ. Cuối tháng, Minh thấy dòng "NAT gateway data processing" tăng vọt. Dùng Cost Explorer lọc theo usage type, rồi xem VPC Flow Logs, Minh phát hiện phần lớn lưu lượng qua NAT là ảnh sản phẩm ghi lên S3 và image kéo từ ECR. Minh làm ba việc: tạo <b>gateway endpoint cho S3</b> (không tốn thêm tiền), tạo <b>interface endpoint cho ECR</b> vì lượng image đủ lớn để bù tiền giờ của endpoint, và ở môi trường dev gộp ba NAT gateway còn một. Production vẫn giữ mỗi AZ một NAT gateway vì cần highly available.</p>
</div>

<h3>VPC endpoints: gateway endpoint và interface endpoint</h3>
<p><b>VPC endpoint</b> cho tài nguyên trong VPC gọi dịch vụ AWS mà không cần internet gateway hay NAT. Có hai loại bạn phải phân biệt được bằng chi phí:</p>
<table><tr><th>Tiêu chí</th><th>Gateway endpoint</th><th>Interface endpoint (AWS PrivateLink)</th></tr>
<tr><td>Dịch vụ</td><td>Chỉ <b>Amazon S3</b> và <b>DynamoDB</b></td><td>Hầu hết dịch vụ AWS (kể cả S3, DynamoDB), dịch vụ của đối tác và dịch vụ riêng của bạn</td></tr>
<tr><td>Cách hoạt động</td><td>Một route trong route table trỏ tới endpoint (dùng prefix list của dịch vụ); không dùng PrivateLink</td><td>Network interface có private IP đặt trong subnet của bạn</td></tr>
<tr><td>Chi phí</td><td><b>Không tốn thêm tiền</b></td><td>Tính theo <b>giờ cho mỗi endpoint ở mỗi AZ</b> và theo <b>GB xử lý</b></td></tr>
<tr><td>Truy cập từ on-premises, từ VPC peered ở Region khác, qua transit gateway</td><td>Không được</td><td>Được</td></tr></table>
<p>Quy tắc chọn theo chi phí:</p>
<ul><li>Instance trong private subnet đọc ghi <b>S3 hoặc DynamoDB cùng Region</b>: luôn tạo gateway endpoint. Lưu lượng đó không còn đi qua NAT gateway nên hết phí xử lý theo GB, mà endpoint lại miễn phí.</li>
<li>Gọi các dịch vụ AWS khác (ECR, SQS, CloudWatch, Secrets Manager…) với lượng dữ liệu lớn: cân nhắc interface endpoint. Endpoint có tiền giờ nên chỉ đáng khi lưu lượng đủ nhiều, hoặc khi yêu cầu bảo mật là "không đi qua internet".</li>
<li>Cần vào S3 <b>từ on-premises</b> qua Direct Connect hoặc VPN bằng private IP: gateway endpoint không dùng được, phải dùng interface endpoint. Có thể dùng cả hai: lưu lượng trong VPC đi gateway endpoint (miễn phí), lưu lượng từ on-premises đi interface endpoint.</li></ul>

<h3>Quy tắc tính tiền data transfer</h3>
<p>Đây là bảng nên thuộc lòng. Giá cụ thể khác nhau theo Region và thay đổi theo thời gian, nhưng thứ tự "miễn phí → rẻ → đắt" thì ổn định.</p>
<table><tr><th>Đường đi của dữ liệu</th><th>Tính tiền</th></tr>
<tr><td>Internet → AWS (data transfer in)</td><td><b>Miễn phí</b></td></tr>
<tr><td>Trong cùng một AZ, dùng private IP (kể cả qua VPC peering)</td><td><b>Miễn phí</b></td></tr>
<tr><td>AZ → AZ trong cùng Region</td><td>Có phí theo GB, tính ở <b>cả hai đầu</b> (chiều ra và chiều vào)</td></tr>
<tr><td>Region → Region</td><td>Có phí theo GB, tính ở Region <b>gửi đi</b>; chiều vào Region đích không tính</td></tr>
<tr><td>AWS → internet (data transfer out)</td><td>Có phí theo GB, thường là mức cao nhất; mỗi tháng có 100 GB đầu miễn phí</td></tr>
<tr><td>AWS origin (S3, ALB, API Gateway…) → CloudFront</td><td><b>Miễn phí</b>; CloudFront → người xem tính theo giá của CloudFront</td></tr>
<tr><td>Đi qua NAT gateway, interface endpoint hoặc Transit Gateway</td><td>Cộng thêm phí xử lý theo GB của thiết bị đó</td></tr></table>
<p>Từ bảng này suy ra các cách định tuyến tiết kiệm mà exam guide liệt kê:</p>
<ul><li><b>AZ to AZ</b>: các thành phần "nói chuyện" nhiều với nhau (app server và cache, node trong một cluster) nên ở cùng AZ nếu yêu cầu sẵn sàng cho phép. Production vẫn cần Multi-AZ; đừng hy sinh độ sẵn sàng chỉ để tiết kiệm phí cross-AZ trừ khi đề nói workload chịu được.</li>
<li><b>Region to Region</b>: đặt compute cùng Region với dữ liệu nó xử lý. Chỉ replicate sang Region khác khi có yêu cầu DR hoặc độ trễ.</li>
<li><b>Ra internet</b>: nội dung cho người dùng nên đi qua CloudFront (bài 4-8); nén dữ liệu; cache ở edge.</li></ul>

<h3>Private IP và public IP: cùng một đích, hai mức giá</h3>
<p>Hai instance trong cùng một AZ gọi nhau bằng <b>private IP</b> thì không mất phí data transfer. Nếu chúng gọi nhau qua <b>public IP hoặc Elastic IP</b>, lưu lượng bị tính như data transfer trong Region (hoặc như internet nếu khác Region), dù hai máy ở sát nhau. Thêm nữa, AWS tính tiền theo giờ cho <b>mọi public IPv4 address</b>, kể cả địa chỉ đang gắn vào instance đang chạy và Elastic IP.</p>
<ul><li>Trong VPC, luôn cấu hình ứng dụng gọi nhau bằng private IP hoặc tên DNS nội bộ.</li>
<li>Giữa hai VPC cùng Region: VPC peering giữ lưu lượng trên private IP; cùng AZ thì miễn phí, khác AZ thì tính phí cross-AZ, không có phí xử lý theo GB.</li>
<li>Tới dịch vụ AWS: dùng VPC endpoint thay vì đi vòng qua NAT gateway và địa chỉ public.</li>
<li>Bỏ các public IPv4 và Elastic IP không cần thiết; đặt instance sau load balancer trong private subnet.</li></ul>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul><li><b>"Gateway endpoint có cho mọi dịch vụ"</b>: sai, chỉ S3 và DynamoDB. Dịch vụ khác phải dùng interface endpoint và có phí.</li>
<li><b>"Interface endpoint cho S3 rẻ hơn NAT nên dùng luôn"</b>: nếu chỉ truy cập từ trong VPC thì gateway endpoint còn rẻ hơn nữa vì miễn phí.</li>
<li><b>"NAT gateway đã highly available nên một cái là đủ cho mọi AZ"</b>: nó chỉ dự phòng trong AZ của nó. AZ đó hỏng thì các AZ khác mất đường ra.</li>
<li><b>"Data transfer giữa các AZ miễn phí vì cùng Region"</b>: sai, có phí và tính cả hai đầu.</li>
<li><b>"Dùng Elastic IP cho tiện, cùng AZ nên không mất tiền"</b>: sai, đi qua public IP thì bị tính phí; dùng private IP mới miễn phí.</li>
<li><b>"NAT instance luôn rẻ hơn"</b>: chỉ đúng với lưu lượng nhỏ và khi không tính công vận hành; nó không đáp ứng yêu cầu "least operational overhead".</li></ul>
</div>

<h3>Rà soát workload đang chạy để tối ưu mạng</h3>
<p>Kỹ năng "reviewing existing workloads for network optimizations" trong exam guide là quy trình sau:</p>
<div class="flow"><span>Đo: Cost Explorer, CUR theo usage type</span><span>Tìm nguồn: VPC Flow Logs, CloudWatch metrics</span><span>Đổi đường đi: endpoint, cùng AZ, private IP, CloudFront</span><span>Bớt tài nguyên tính giờ</span><span>Theo dõi bằng AWS Budgets</span></div>
<ul><li><b>Đo</b>: trong AWS Cost Explorer, nhóm theo <b>usage type</b> để tách các dòng data transfer (giữa các AZ, giữa các Region, ra internet) và NAT gateway. AWS Cost and Usage Report cho chi tiết tới từng tài nguyên. Gắn cost allocation tags để biết đội nào tạo ra lưu lượng.</li>
<li><b>Tìm nguồn</b>: VPC Flow Logs cho biết cặp nguồn và đích nào chiếm nhiều byte nhất; CloudWatch metrics của NAT gateway cho biết số byte qua NAT theo thời gian.</li>
<li><b>Đổi đường đi</b>: S3 và DynamoDB qua gateway endpoint; dịch vụ AWS khác qua interface endpoint nếu đủ lưu lượng; gom các thành phần hay trao đổi về cùng AZ; đổi public IP thành private IP; đưa nội dung tĩnh ra CloudFront.</li>
<li><b>Bớt tài nguyên tính giờ</b>: NAT gateway của môi trường dev, interface endpoint không ai dùng, Elastic IP bỏ quên, load balancer thừa.</li>
<li><b>Theo dõi</b>: đặt AWS Budgets cho nhóm chi phí mạng để biết sớm khi lưu lượng tăng bất thường.</li></ul>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul><li>"Private subnet, large volume to <b>Amazon S3</b>, reduce NAT gateway cost" → <b>gateway VPC endpoint</b> cho S3.</li>
<li>"Private access to <b>DynamoDB</b>, no additional cost" → <b>gateway endpoint</b>.</li>
<li>"Access S3 privately <b>from on-premises</b> over Direct Connect/VPN" → <b>interface endpoint</b> (gateway endpoint không dùng được từ on-premises).</li>
<li>"Private subnets call SQS / ECR / Secrets Manager, must not traverse the internet" → <b>interface endpoint</b> (PrivateLink).</li>
<li>"Highly available outbound internet access for private subnets in multiple AZs" → <b>NAT gateway in each AZ</b>, route table mỗi AZ trỏ vào NAT cùng AZ.</li>
<li>"Development environment, minimize cost, outage acceptable" → <b>a single shared NAT gateway</b> (hoặc NAT instance nhỏ nếu đề chấp nhận tự quản lý).</li>
<li>"High inter-AZ data transfer charges" → đặt tài nguyên cùng AZ, dùng private IP, NAT gateway cùng AZ.</li>
<li>"Instances communicate using Elastic IP addresses, unexpected data transfer charges" → chuyển sang <b>private IP</b>.</li>
<li>"Identify which resources generate data transfer cost" → Cost Explorer theo usage type, CUR, VPC Flow Logs.</li></ul>
</div>
`,
    summary: [
      "Hóa đơn mạng có ba loại: tính theo giờ (NAT gateway, interface endpoint, attachment, public IPv4), theo GB xử lý (NAT gateway, interface endpoint, Transit Gateway) và theo GB truyền đi (cross-AZ, cross-Region, ra internet).",
      "NAT gateway tính theo giờ và theo GB xử lý; NAT instance tính theo instance type và giờ chạy nhưng bạn tự vá, tự failover. Managed và highly available → NAT gateway.",
      "Một NAT gateway dùng chung rẻ tiền giờ nhưng phát sinh phí cross-AZ và mất đường ra nếu AZ của nó hỏng; production nên có NAT gateway ở mỗi AZ.",
      "Gateway endpoint chỉ có cho S3 và DynamoDB, không tốn thêm tiền, không dùng được từ on-premises; interface endpoint (PrivateLink) tính theo giờ mỗi AZ và theo GB xử lý.",
      "Data transfer: từ internet vào miễn phí; cùng AZ bằng private IP miễn phí; AZ sang AZ tính cả hai đầu; Region sang Region tính ở Region gửi; ra internet đắt nhất; AWS origin tới CloudFront miễn phí.",
      "Gọi nhau qua public IP hoặc Elastic IP bị tính phí dù cùng AZ; mọi public IPv4 address đều bị tính tiền theo giờ.",
      "Rà soát: đo bằng Cost Explorer và CUR theo usage type, tìm nguồn bằng VPC Flow Logs, đổi đường đi (endpoint, cùng AZ, private IP, CloudFront), bớt tài nguyên tính giờ, đặt Budgets."
    ],
    terms: [
      ["data transfer out (DTO)", "dữ liệu truyền từ AWS ra ngoài (internet, Region khác), tính tiền theo GB"],
      ["data processing charge", "phí theo GB dữ liệu đi qua một thiết bị mạng như NAT gateway, interface endpoint, Transit Gateway"],
      ["NAT gateway", "dịch vụ NAT do AWS quản lý, tính theo giờ và theo GB xử lý"],
      ["NAT instance", "EC2 instance tự cấu hình làm NAT, tính theo instance type, bạn tự quản lý"],
      ["zone-independent architecture", "kiến trúc mà mỗi AZ tự có đủ thành phần (ví dụ NAT gateway riêng), không phụ thuộc AZ khác"],
      ["gateway endpoint", "VPC endpoint dạng route trong route table, chỉ cho S3 và DynamoDB, không tốn thêm tiền"],
      ["interface endpoint", "VPC endpoint dạng network interface có private IP (AWS PrivateLink), tính theo giờ và theo GB"],
      ["prefix list", "danh sách dải IP của một dịch vụ AWS, dùng làm đích trong route của gateway endpoint"],
      ["inter-AZ data transfer", "dữ liệu truyền giữa các Availability Zone trong cùng Region, có tính phí"],
      ["usage type", "loại mức dùng trên hóa đơn; dùng để lọc các dòng data transfer trong Cost Explorer và CUR"]
    ]
  },
// ───────────────────────── 4-8 ─────────────────────────
  {
    id: "4-8",
    module: 4,
    title: "Mạng tiết kiệm (2): Direct Connect, VPN, Transit Gateway, CloudFront, DNS và throttling",
    mins: 30,
    goals: [
      "Chọn kết nối on-premises theo chi phí và băng thông: internet, Site-to-Site VPN (một hay nhiều VPN, ECMP) hay Direct Connect (dedicated, hosted, tốc độ cổng)",
      "So sánh Transit Gateway với VPC peering theo chi phí và quy mô",
      "Biết khi nào CDN và edge caching (CloudFront) giúp giảm tiền, và khi nào Global Accelerator đáng hoặc không đáng chi",
      "Giảm số load balancer bằng host-based và path-based routing của ALB; dùng alias record và routing policy của Route 53 hợp lý",
      "Chọn chiến lược throttling: API Gateway throttling và usage plans, caching, SQS làm bộ đệm, AWS WAF rate-based rule"
    ],
    html: `
<h3>Nối on-premises với AWS: internet, VPN hay Direct Connect?</h3>
<p>Có ba cách đưa lưu lượng giữa data center của công ty và AWS. Mỗi cách đổi tiền lấy một thứ khác nhau: độ ổn định, băng thông, thời gian triển khai.</p>
<table><tr><th>Tiêu chí</th><th>Internet công cộng</th><th>AWS Site-to-Site VPN</th><th>AWS Direct Connect</th></tr>
<tr><td>Đường đi</td><td>Internet, tới endpoint public (HTTPS)</td><td>Tunnel IPsec mã hóa chạy trên internet</td><td>Đường riêng tới Direct Connect location, không qua nhà cung cấp internet</td></tr>
<tr><td>Tính tiền</td><td>Chỉ data transfer out thông thường</td><td>Theo giờ cho mỗi VPN connection + data transfer thông thường</td><td>Theo giờ cổng (port hours, tùy dung lượng và loại connection) + data transfer out theo mức giá của Direct Connect</td></tr>
<tr><td>Băng thông</td><td>Tùy đường internet</td><td>Tối đa 1,25 Gbps mỗi tunnel chuẩn</td><td>Từ 50 Mbps tới 400 Gbps tùy loại</td></tr>
<tr><td>Độ ổn định</td><td>Thất thường</td><td>Thất thường (vẫn là internet)</td><td>Ổn định, nhất quán</td></tr>
<tr><td>Triển khai</td><td>Có ngay</td><td>Nhanh, chỉ cần cấu hình</td><td>Cần kéo đường vật lý, làm việc với đối tác hoặc colocation</td></tr>
<tr><td>Hợp với</td><td>Truy cập dịch vụ public, lưu lượng ít</td><td>Cần kết nối private nhanh, rẻ, lưu lượng vừa phải; làm đường dự phòng</td><td>Lưu lượng lớn và đều, cần độ trễ ổn định, truyền dữ liệu ra khỏi AWS nhiều</td></tr></table>
<p>Cách suy luận chi phí: VPN có chi phí cố định thấp nên rẻ nhất khi lưu lượng nhỏ. Direct Connect có chi phí cố định cao hơn (cổng, đường truyền của đối tác) nhưng phù hợp khi lưu lượng lớn và đều, và khi doanh nghiệp cần mạng nhất quán. Đề hay cho thêm từ khóa thời gian: "cần trong vài ngày" hoặc "tạm thời" thì chọn VPN; "consistent network performance", "large volumes of data every day" thì chọn Direct Connect.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Giao bánh từ xưởng tới cửa hàng: đi <b>đường công cộng</b> thì không mất gì thêm nhưng hay kẹt xe (internet). Thuê <b>xe bọc kín đi trên đường công cộng</b> thì hàng an toàn nhưng vẫn kẹt xe như cũ (VPN). Xây <b>làn đường riêng</b> thì nhanh và đều, nhưng tốn tiền xây và chỉ đáng khi ngày nào cũng chở nhiều (Direct Connect). Còn CloudFront là mở <b>quầy bán ngay tại từng khu phố</b>: khách mua tại quầy, xưởng đỡ phải chở từng chiếc.</p>
</div>

<h3>Direct Connect: dedicated, hosted và chọn tốc độ cổng</h3>
<p>Direct Connect có hai loại connection, và đây là chỗ exam guide gọi là "private lines, dedicated lines" và "Direct Connect speed":</p>
<table><tr><th></th><th>Dedicated connection</th><th>Hosted connection</th></tr>
<tr><td>Là gì</td><td>Một cổng Ethernet vật lý dành riêng cho một khách hàng</td><td>Connection do AWS Direct Connect Partner cấp thay khách hàng</td></tr>
<tr><td>Tốc độ</td><td>1 Gbps, 10 Gbps, 100 Gbps, 400 Gbps</td><td>Từ 50 Mbps tới 25 Gbps (50, 100, 200, 300, 400, 500 Mbps; 1, 2, 5, 10, 25 Gbps)</td></tr>
<tr><td>Đổi tốc độ</td><td>Không đổi được sau khi tạo; phải tạo connection mới</td><td>Do Partner thay đổi (nếu Partner hỗ trợ)</td></tr>
<tr><td>Yêu cầu qua</td><td>Console, CLI hoặc API của AWS</td><td>Liên hệ Partner</td></tr></table>
<ul><li>Cần <b>dưới 1 Gbps</b> (ví dụ 200 Mbps) thì chọn <b>hosted connection</b>: trả tiền cổng nhỏ hơn nhiều so với thuê hẳn cổng 1 Gbps dedicated.</li>
<li>Cần băng thông rất lớn hoặc toàn quyền với cổng vật lý thì chọn <b>dedicated</b>. Có thể gom nhiều dedicated connection thành một LAG (link aggregation group).</li>
<li>Hóa đơn Direct Connect có hai phần: <b>port hours</b> (theo dung lượng và loại connection) và <b>data transfer out</b>. Chọn cổng quá to so với nhu cầu là lãng phí tiền giờ suốt cả tháng.</li>
<li>Muốn mã hóa IPsec trên Direct Connect thì chạy Site-to-Site VPN trên connection đó, hoặc dùng MACsec trên connection có hỗ trợ.</li>
<li>Dự phòng rẻ nhất cho Direct Connect là một <b>Site-to-Site VPN</b> làm đường backup (rẻ hơn connection Direct Connect thứ hai, nhưng băng thông và độ ổn định thấp hơn). Workload quan trọng thì dùng hai connection Direct Connect ở hai location.</li></ul>

<h3>Site-to-Site VPN: một VPN, nhiều VPN và ECMP</h3>
<p>Mỗi Site-to-Site VPN connection có <b>hai tunnel</b>, mỗi tunnel kết thúc ở một AZ khác nhau để dự phòng. Băng thông tối đa của một tunnel chuẩn là <b>1,25 Gbps</b>. Với virtual private gateway, bạn không cộng dồn băng thông các tunnel được. Muốn nhiều hơn thì có các cách sau:</p>
<ul><li><b>Transit Gateway + ECMP</b> (equal-cost multi-path): gắn VPN vào transit gateway, bật ECMP và dùng dynamic routing (BGP), lưu lượng được chia đều qua nhiều tunnel của nhiều VPN connection. ECMP không dùng được với VPN dùng static routing.</li>
<li><b>Large Bandwidth Tunnel</b>: tunnel tới 5 Gbps, chỉ có cho VPN gắn vào Transit Gateway hoặc Cloud WAN, không có cho virtual private gateway.</li>
<li>Cần cao hơn nữa và ổn định: chuyển sang <b>Direct Connect</b>.</li></ul>
<p>Mỗi VPN connection tính tiền theo giờ, nên "nhiều VPN" nghĩa là nhân tiền giờ lên, cộng thêm tiền attachment và phí xử lý theo GB của Transit Gateway. Hãy chỉ thêm VPN khi băng thông một VPN thật sự không đủ. <b>Accelerated Site-to-Site VPN</b> (đi qua mạng của Global Accelerator) cải thiện độ ổn định nhưng tính thêm tiền giờ của accelerator.</p>
<div class="flow"><span>Một VPN (2 tunnel) trên virtual private gateway</span><span>Nhiều VPN + ECMP trên Transit Gateway</span><span>Large Bandwidth Tunnel</span><span>Direct Connect</span></div>

<h3>Transit Gateway so với VPC peering</h3>
<p>Khi có nhiều VPC cần nói chuyện với nhau, bạn chọn giữa nối trực tiếp từng cặp (<b>VPC peering</b>) và nối tất cả vào một trung tâm (<b>AWS Transit Gateway</b>).</p>
<table><tr><th>Tiêu chí</th><th>VPC peering</th><th>Transit Gateway</th></tr>
<tr><td>Mô hình</td><td>Nối trực tiếp 1-1 giữa hai VPC, không transitive (A-B và B-C không cho A tới C)</td><td>Hub-and-spoke: một router ảo cấp Region nối VPC, VPN, Direct Connect gateway, transit gateway khác</td></tr>
<tr><td>Tính tiền</td><td>Tạo peering không mất phí; chỉ có data transfer (cùng AZ miễn phí, khác AZ hoặc khác Region có phí)</td><td>Theo giờ cho <b>mỗi attachment</b> + <b>phí xử lý theo GB</b> gửi vào transit gateway</td></tr>
<tr><td>Quy mô</td><td>Số kết nối tăng rất nhanh khi số VPC tăng; khó quản lý route</td><td>Thêm một VPC là thêm một attachment; quản lý route tập trung</td></tr>
<tr><td>Kết nối on-premises dùng chung</td><td>Không: không đi được qua peering tới VPN hoặc Direct Connect của VPC kia</td><td>Có: một VPN hoặc Direct Connect dùng chung cho mọi VPC</td></tr>
<tr><td>Chọn khi</td><td>Ít VPC, lưu lượng giữa chúng lớn, muốn chi phí thấp nhất</td><td>Nhiều VPC, nhiều account, cần định tuyến tập trung và chia sẻ kết nối hybrid</td></tr></table>
<p>Hai câu kết luận cho đề thi: "MOST cost-effective" cho hai hoặc vài VPC là VPC peering; "least operational overhead" hoặc "scalable" cho hàng chục VPC là Transit Gateway. Nếu một cặp VPC trao đổi lượng dữ liệu rất lớn, có thể peering riêng cặp đó để tránh phí xử lý theo GB của Transit Gateway, các VPC còn lại vẫn qua Transit Gateway.</p>

<h3>CDN và edge caching với CloudFront</h3>
<p><b>Amazon CloudFront</b> là CDN: lưu bản sao nội dung ở edge location gần người dùng. Về chi phí, CloudFront giúp theo ba hướng:</p>
<ul><li><b>Data transfer từ AWS origin tới CloudFront miễn phí</b> (S3, ALB, API Gateway…). Bạn trả data transfer out theo giá của CloudFront thay vì giá ra internet của Region.</li>
<li><b>Ít request tới origin hơn</b>: nội dung đã cache được trả từ edge, nên EC2, ALB, Lambda, database phía sau xử lý ít request hơn và có thể chạy cỡ nhỏ hơn. Tăng cache hit ratio bằng TTL hợp lý, cache key gọn (chỉ chuyển tiếp header, cookie, query string thật sự cần) và nén nội dung.</li>
<li><b>Chặn lưu lượng xấu ở edge</b>: kết hợp AWS WAF để request độc hại không chạm tới origin.</li></ul>
<p>Hai lựa chọn về giá cần biết:</p>
<ul><li><b>Price class</b>: mặc định (<b>Price Class All</b>) CloudFront phục vụ từ mọi edge location. Chọn <b>Price Class 200</b> hoặc <b>Price Class 100</b> thì CloudFront chỉ dùng các edge location thuộc nhóm giá thấp hơn. Đổi lại, người xem ở gần các vùng bị loại ra có thể gặp hiệu năng chậm hơn. Hợp khi người dùng tập trung ở vài khu vực.</li>
<li><b>Flat-rate pricing plans</b> (mới): các gói Free, Pro, Business, Premium với giá cố định mỗi tháng, gộp CloudFront, AWS WAF và chống DDoS, Route 53 DNS, log, chứng chỉ TLS và credit lưu trữ S3; không có phí vượt mức (no overage). Hợp khi cần hóa đơn dễ đoán. Cách tính truyền thống theo mức dùng gọi là pay-as-you-go.</li></ul>
<p>Khi nào <b>không</b> cần CDN: nội dung thay đổi theo từng người dùng và không cache được, người dùng chỉ ở một nơi gần Region, hoặc lưu lượng rất nhỏ. Còn với nội dung tĩnh, video, tải file, API có thể cache thì CloudFront gần như luôn là đáp án "reduce data transfer cost and origin load".</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Trang đặt bánh của BánhNgon phục vụ ảnh sản phẩm từ S3 và API từ một ALB. Trước đây ứng dụng trả ảnh thẳng từ EC2, tiền data transfer out và CPU đều cao. Minh đặt CloudFront phía trước: ảnh lấy từ S3 qua origin access control, cache 24 giờ; API đi qua cùng distribution với TTL ngắn. Vì khách hàng chủ yếu ở Việt Nam và Đông Nam Á, Minh kiểm tra xem price class thấp hơn Price Class All có còn gồm các edge location gần khách của mình không rồi mới chọn. Kết quả: số request tới ALB giảm rõ, Auto Scaling group thu nhỏ được, và hóa đơn data transfer out của EC2 gần như biến mất. Minh không dùng Global Accelerator vì ứng dụng là HTTP có thể cache, không cần IP tĩnh.</p>
</div>

<h3>Global Accelerator: khi nào đáng tiền?</h3>
<p><b>AWS Global Accelerator</b> cho bạn hai địa chỉ IPv4 tĩnh dạng anycast và đưa lưu lượng người dùng vào mạng toàn cầu của AWS ở edge gần nhất, rồi tới endpoint (ALB, NLB, EC2 instance, Elastic IP) ở Region tốt nhất. Nó <b>không cache</b> nội dung. Nó tính tiền theo <b>giờ cho mỗi accelerator</b> cộng với phí <b>Data Transfer-Premium theo GB</b>, và phí này cộng thêm vào tiền data transfer out thông thường. Nghĩa là Global Accelerator luôn làm hóa đơn tăng; bạn mua hiệu năng và độ sẵn sàng, không mua tiết kiệm.</p>
<table><tr><th>Đáng chi khi</th><th>Không đáng chi khi</th></tr>
<tr><td>Ứng dụng TCP/UDP không phải HTTP (game, VoIP, IoT) cần độ trễ thấp toàn cầu</td><td>Nội dung HTTP cache được → CloudFront rẻ hơn và còn giảm tải origin</td></tr>
<tr><td>Cần IP tĩnh cố định để đối tác whitelist</td><td>Người dùng ở cùng khu vực với Region</td></tr>
<tr><td>Cần failover nhanh giữa các Region, không phụ thuộc DNS cache của client</td><td>Chỉ cần định tuyến theo độ trễ hoặc failover ở mức DNS → Route 53 latency hoặc failover routing rẻ hơn</td></tr></table>

<h3>Load balancing: một ALB cho nhiều ứng dụng</h3>
<p>Load balancer tính tiền theo giờ và theo mức dùng, nên mỗi load balancer thừa là một khoản cố định. <b>Application Load Balancer</b> (Layer 7) cho phép dùng chung:</p>
<ul><li><b>Host-based routing</b> (host condition): định tuyến theo trường host trong HTTP header, ví dụ shop.example.com và api.example.com vào hai target group khác nhau trên cùng một ALB.</li>
<li><b>Path-based routing</b> (path condition): định tuyến theo URL, ví dụ /orders và /images vào hai dịch vụ khác nhau.</li>
<li>Một instance có thể đăng ký vào nhiều target group trên các port khác nhau, hợp với container trên ECS.</li></ul>
<p>Vì vậy mười microservice không cần mười ALB: một ALB với các listener rule là đủ và rẻ hơn nhiều. Nhiều tên miền dùng chung một HTTPS listener được nhờ gắn nhiều chứng chỉ (SNI). Chọn loại load balancer (ALB, NLB, Gateway Load Balancer) đã học ở bài 4-5.</p>

<h3>DNS với Route 53: alias record và routing policy</h3>
<ul><li><b>Alias record</b>: bản ghi mở rộng riêng của Route 53, trỏ tới tài nguyên AWS (CloudFront distribution, load balancer, S3 static website, API Gateway…). Route 53 <b>không tính tiền query</b> cho alias trỏ tới tài nguyên AWS, và alias dùng được ở <b>zone apex</b> (example.com). CNAME thì bị tính tiền query và không tạo được ở zone apex. Vì vậy trỏ tên miền tới tài nguyên AWS thì chọn alias.</li>
<li><b>Routing policy</b>: simple, weighted, latency, failover, geolocation, geoproximity, IP-based, multivalue answer. Góc nhìn chi phí: latency và failover routing là cách rẻ để có định tuyến đa Region và DR ở mức DNS, trước khi nghĩ tới Global Accelerator. Weighted routing giúp chuyển dần lưu lượng khi thử nghiệm. Geolocation giúp giữ người dùng ở Region gần họ, giảm lưu lượng liên Region.</li>
<li>TTL dài hơn thì resolver hỏi Route 53 ít hơn (ít query tính tiền hơn), nhưng thay đổi bản ghi lan chậm hơn.</li></ul>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul><li><b>"VPN nhanh và ổn định hơn internet"</b>: VPN vẫn chạy trên internet, chỉ thêm mã hóa. Cần ổn định thì Direct Connect.</li>
<li><b>"Cần 300 Mbps thì thuê dedicated 1 Gbps"</b>: lãng phí; hosted connection có các mức dưới 1 Gbps.</li>
<li><b>"Thêm tunnel VPN trên virtual private gateway để tăng băng thông"</b>: không cộng dồn được; ECMP cần Transit Gateway và BGP.</li>
<li><b>"Transit Gateway luôn tốt hơn peering"</b>: nó có tiền giờ cho mỗi attachment và phí xử lý theo GB; vài VPC thì peering rẻ hơn.</li>
<li><b>"Global Accelerator giảm chi phí data transfer"</b>: ngược lại, nó cộng thêm phí; thứ giảm chi phí là CloudFront.</li>
<li><b>"Usage plan và API key dùng để xác thực"</b>: không. API key chỉ để nhận diện client cho throttling và quota; xác thực dùng IAM, Lambda authorizer hoặc Cognito.</li></ul>
</div>

<h3>Chiến lược throttling: bảo vệ backend và hóa đơn</h3>
<p><b>Throttling</b> là giới hạn tốc độ request. Trong kiến trúc serverless trả tiền theo request, một đợt lưu lượng bất thường (bot, client lỗi vòng lặp) vừa làm sập backend vừa làm tăng hóa đơn. Chọn công cụ theo vị trí cần chặn:</p>
<table><tr><th>Nhu cầu</th><th>Công cụ</th></tr>
<tr><td>Giới hạn tốc độ gọi API nói chung</td><td><b>API Gateway throttling</b>: thuật toán token bucket với rate và burst; vượt ngưỡng thì trả lỗi 429 Too Many Requests. Mặc định mỗi account mỗi Region có 10.000 request mỗi giây và burst 5.000 (một số Region thấp hơn); đặt được ngưỡng riêng cho từng stage và method</td></tr>
<tr><td>Giới hạn theo từng khách hàng hoặc đối tác</td><td><b>Usage plan + API key</b>: ngưỡng throttle và quota (số request tối đa trong một khoảng thời gian) cho mỗi API key</td></tr>
<tr><td>Giảm số lần gọi backend cho cùng một câu trả lời</td><td><b>Caching</b>: API Gateway cache (TTL mặc định 300 giây, tối đa 3.600 giây; tính tiền theo giờ theo cỡ cache), CloudFront, ElastiCache</td></tr>
<tr><td>Tải ghi tăng đột biến nhưng không cần trả lời ngay</td><td><b>Amazon SQS làm bộ đệm</b>: nhận request vào queue, consumer xử lý theo tốc độ backend chịu được; không phải cấp phát backend theo đỉnh</td></tr>
<tr><td>Chặn một IP gửi quá nhiều request (bot, tấn công HTTP flood)</td><td><b>AWS WAF rate-based rule</b> trên CloudFront, ALB hoặc API Gateway</td></tr></table>
<p>Lưu ý: throttling và quota của usage plan được áp dụng theo kiểu best-effort, không phải giới hạn cứng. AWS khuyên đừng dựa vào usage plan để kiểm soát chi phí; hãy dùng AWS Budgets để theo dõi chi phí và AWS WAF để quản lý request. Client gặp lỗi 429 nên thử lại với exponential backoff.</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul><li>"Consistent network performance, large daily data transfer between on-premises and AWS" → <b>Direct Connect</b>.</li>
<li>"Needs private encrypted connectivity within days, low cost" → <b>Site-to-Site VPN</b>.</li>
<li>"Needs 500 Mbps dedicated private connectivity, MOST cost-effective" → Direct Connect <b>hosted connection</b>.</li>
<li>"Cost-effective backup for Direct Connect" → <b>Site-to-Site VPN</b> làm failover.</li>
<li>"VPN throughput beyond a single tunnel" → <b>Transit Gateway với ECMP</b> qua nhiều VPN (BGP).</li>
<li>"Two VPCs, lowest cost" → <b>VPC peering</b>. "Dozens of VPCs and on-premises, centralized routing" → <b>Transit Gateway</b>.</li>
<li>"Reduce data transfer out cost and load on origin for static content" → <b>CloudFront</b>.</li>
<li>"Viewers concentrated in a few geographic areas, reduce CloudFront cost, slower delivery elsewhere is acceptable" → <b>price class</b> thấp hơn Price Class All.</li>
<li>"Non-HTTP (UDP/TCP), static IP addresses, fast regional failover" → <b>Global Accelerator</b>.</li>
<li>"Many microservices each with its own ALB, reduce cost" → <b>một ALB</b> với host-based và path-based routing.</li>
<li>"Root domain (zone apex) pointing to ALB/CloudFront" → Route 53 <b>alias record</b>.</li>
<li>"Limit requests per customer/partner" → API Gateway <b>usage plans + API keys</b>.</li>
<li>"Absorb traffic spikes without scaling the backend for peak" → <b>SQS</b> queue làm buffer.</li>
<li>"Block IPs that send too many requests" → AWS WAF <b>rate-based rule</b>.</li></ul>
</div>
`,
    summary: [
      "Internet rẻ và có ngay nhưng thất thường; Site-to-Site VPN rẻ, nhanh triển khai, mã hóa, vẫn chạy trên internet (1,25 Gbps mỗi tunnel chuẩn); Direct Connect ổn định, băng thông lớn, hợp lưu lượng lớn và đều.",
      "Direct Connect dedicated có 1, 10, 100, 400 Gbps và không đổi được tốc độ sau khi tạo; hosted connection qua Partner có từ 50 Mbps tới 25 Gbps, hợp nhu cầu dưới 1 Gbps. Hóa đơn gồm port hours và data transfer out.",
      "Muốn băng thông VPN cao hơn một tunnel: Transit Gateway + ECMP (cần BGP) hoặc Large Bandwidth Tunnel; mỗi VPN connection tính tiền theo giờ. VPN là đường backup rẻ cho Direct Connect.",
      "VPC peering không mất phí tạo, chỉ có data transfer, hợp ít VPC; Transit Gateway tính theo giờ mỗi attachment và theo GB xử lý, hợp nhiều VPC và chia sẻ kết nối hybrid.",
      "CloudFront giảm data transfer out và tải origin (transfer từ AWS origin tới CloudFront miễn phí); price class thấp hơn giảm giá nhưng có thể chậm với người xem ở vùng bị loại; có thêm các gói flat-rate không phí vượt mức.",
      "Global Accelerator cộng thêm tiền giờ và phí Data Transfer-Premium: chỉ chọn khi cần IP tĩnh, giao thức không phải HTTP hoặc failover đa Region nhanh; nội dung cache được thì dùng CloudFront.",
      "Gộp nhiều ứng dụng vào một ALB bằng host/path rule; Route 53 alias miễn phí query và dùng được ở zone apex; throttling bằng API Gateway (429, usage plans), caching, SQS buffer và WAF rate-based rule."
    ],
    terms: [
      ["dedicated connection", "connection Direct Connect là một cổng vật lý dành riêng cho một khách hàng (1, 10, 100, 400 Gbps)"],
      ["hosted connection", "connection Direct Connect do AWS Direct Connect Partner cấp, có các mức từ 50 Mbps"],
      ["port hours", "số giờ cổng Direct Connect được cấp, một trong hai phần tính tiền của Direct Connect"],
      ["ECMP (equal-cost multi-path)", "chia lưu lượng qua nhiều đường có chi phí định tuyến bằng nhau để cộng dồn băng thông VPN trên Transit Gateway"],
      ["transit gateway attachment", "một kết nối (VPC, VPN, Direct Connect gateway, peering) gắn vào transit gateway, tính tiền theo giờ"],
      ["price class", "thiết lập của CloudFront giới hạn nhóm edge location được dùng để giảm giá"],
      ["cache hit ratio", "tỉ lệ request được trả từ cache ở edge mà không phải về origin"],
      ["alias record", "bản ghi riêng của Route 53 trỏ tới tài nguyên AWS, dùng được ở zone apex, không tính tiền query"],
      ["host-based / path-based routing", "listener rule của ALB định tuyến theo tên miền hoặc đường dẫn URL tới các target group khác nhau"],
      ["usage plan", "cấu hình API Gateway đặt ngưỡng throttle và quota cho từng API key"],
      ["rate-based rule", "rule của AWS WAF đếm request và giới hạn khi tốc độ quá cao"],
      ["429 Too Many Requests", "mã lỗi HTTP trả về khi request bị throttle"]
    ]
  },
);

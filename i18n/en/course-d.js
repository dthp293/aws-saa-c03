(function(){var I=window.CLF_I18N=window.CLF_I18N||{};var L=I.en=I.en||{};['q','course','lessons','glossary','services','domains','ui'].forEach(function(k){L[k]=L[k]||{};});
L.course["3-1"]={title:"Object, file, block: choosing a storage type and optimizing Amazon S3 performance",goals:["Distinguish object storage, file storage, and block storage and the performance characteristics of each","Choose correctly between Amazon S3, Amazon EBS, Amazon EFS, and Amazon FSx from the requirements in a question","Know the techniques for improving S3 performance: prefixes, multipart upload, byte-range fetches, Transfer Acceleration, S3 Express One Zone","Recognize which storage services scale automatically and which must be provisioned in advance"],html:`
<h3>Three kinds of storage: object, file, block</h3>
<p>For CLF-C02 you only needed to remember "S3 is object, EBS is block, EFS is file". For SAA-C03, the question gives you a workload together with requirements for latency, throughput, number of concurrent clients, protocol, and so on, and you must choose the storage type <b>and the configuration</b> that meets them.</p>
<table><tr><th>Type</th><th>How data is accessed</th><th>AWS services</th><th>Good for</th></tr>
<tr><td><b>Block</b></td><td>A raw disk split into blocks that the operating system formats itself (ext4, NTFS). Lowest latency, individual blocks can be modified</td><td>Amazon EBS, instance store</td><td>Boot volumes, self-managed databases on EC2, applications that need high IOPS</td></tr>
<tr><td><b>File</b></td><td>A shared directory tree over a network protocol (NFS, SMB), with file locking, mounted by many machines at once</td><td>Amazon EFS, Amazon FSx</td><td>Shared folders, CMS, home directories, HPC</td></tr>
<tr><td><b>Object</b></td><td>Each object = data + metadata + key, accessed through an HTTP API. No partial updates: the whole object is rewritten</td><td>Amazon S3</td><td>Images, video, backups, logs, data lakes, static websites</td></tr></table>
<div class="box idea"><b>🧠 In plain terms</b>
<p><b>Block</b> is a hard drive attached to one machine: the fastest, but (almost always) used by only one machine. <b>File</b> is the office's shared network drive: everyone can open the same folder. <b>Object</b> is a giant left-luggage warehouse: you hand over an item with a ticket number and get the whole item back with that number. Capacity is practically unlimited, but you cannot "edit in place".</p>
</div>

<h3>Reading the requirements to choose a service</h3>
<table><tr><th>Keywords in the question</th><th>Choose</th></tr>
<tr><td>Many Linux EC2 instances in several AZs reading and writing one directory, POSIX, NFS</td><td>Amazon EFS</td></tr>
<tr><td>Windows, SMB, Active Directory, NTFS, DFS</td><td>Amazon FSx for Windows File Server</td></tr>
<tr><td>HPC, machine learning, a parallel file system, sub-millisecond latency</td><td>Amazon FSx for Lustre</td></tr>
<tr><td>A disk for one EC2 instance, a database that needs consistent IOPS</td><td>Amazon EBS (gp3, io2 Block Express)</td></tr>
<tr><td>Temporary data, cache, scratch, extremely high IOPS, loss is acceptable</td><td>Instance store</td></tr>
<tr><td>Unlimited storage, HTTP access, static content, data lake, low cost</td><td>Amazon S3</td></tr></table>
<p>The next two lessons go deeper into EBS (lesson 3-2) and EFS/FSx (lesson 3-3). The rest of this lesson is about S3.</p>

<h3>How S3 scales: request rates per prefix</h3>
<p>S3 does not require you to provision capacity or throughput in advance. S3 performance is measured per <b>prefix</b> (the leading part of the key, for example <code>images/2026/</code>). According to current documentation, S3 supports <b>at least 3,500 PUT/COPY/POST/DELETE requests or 11,000 GET/HEAD requests per second per partitioned prefix</b>, and scales up further as traffic grows.</p>
<p>Because the limit applies per prefix, the way to increase total throughput is to <b>spread requests across many prefixes</b>. For example, reading from 10 prefixes in parallel gives you roughly 10 times the read rate. S3 splits partitions gradually; in the meantime you may get <code>503 Slow Down</code> errors and should retry with exponential backoff.</p>
<p>S3 provides <b>strong read-after-write consistency</b>: after a successful PUT, the next GET always sees the new data. You do not need an extra "wait for synchronization" layer in your design.</p>

<h3>Uploading large files: multipart upload</h3>
<p><b>Multipart upload</b> splits an object into parts, uploads them in parallel, and S3 assembles them. Benefits: it is faster thanks to parallelism, and if the network drops you only resend the failed part.</p>
<ul>
<li>AWS recommends considering multipart upload when an object reaches about <b>100 MB</b>.</li>
<li>Each part is <b>5 MiB to 5 GiB</b>, with at most <b>10,000 parts</b>; the current maximum object size is <b>48.8 TiB</b>.</li>
<li>Set an <i>AbortIncompleteMultipartUpload</i> lifecycle rule to clean up unfinished uploads (their parts are still billed).</li>
</ul>

<h3>Fast downloads: byte-range fetches and caching</h3>
<p><b>Byte-range fetch</b>: use the <code>Range</code> header to download several ranges of one object in parallel, or to fetch only the part you need (for example the first 1 MB that holds a file's header). It is the "download version" of multipart upload.</p>
<p>If the same content is read many times, do not make S3 answer every request: put <b>Amazon CloudFront</b> in front to cache at edge locations (global users), or use <b>Amazon ElastiCache</b> for small data that the application reads repeatedly.</p>

<h3>Long-distance uploads: S3 Transfer Acceleration</h3>
<p><b>S3 Transfer Acceleration</b> is a feature enabled at the bucket level. Users send data to the nearest CloudFront edge location, and the data then travels to the bucket over the AWS private network instead of the public internet. Use it when <b>users around the world upload to one central bucket</b> or when you regularly move GBs to TBs across continents.</p>
<div class="flow"><span>User in Europe</span><span>Nearest edge location</span><span>AWS backbone network</span><span>Bucket in Singapore</span></div>
<div class="box trap"><b>⚠️ Common trap</b>
<p><b>CloudFront</b> speeds up <i>distribution</i> (downloads, with caching). <b>Transfer Acceleration</b> speeds up long-distance <i>uploads/transfers</i> to one bucket, with no caching. If the question says "global users upload large files slowly", choose Transfer Acceleration (often combined with multipart upload), not CloudFront.</p>
</div>

<h3>Lowest latency: S3 Express One Zone</h3>
<p><b>S3 Express One Zone</b> is a high-performance storage class that stores data in <b>a single AZ that you choose</b> (in a directory bucket) and delivers consistent <b>single-digit millisecond</b> latency. Use it when compute (EC2, EKS, EMR, SageMaker AI) is in the same AZ and must read and write very many small objects very quickly: ML training, interactive analytics. The trade-off is that data is not replicated to another AZ, so keep only data that can be recreated or that already has an original copy in S3 Standard.</p>

<h3>Which services grow with demand automatically?</h3>
<table><tr><th>Service</th><th>Capacity</th><th>Performance</th></tr>
<tr><td>Amazon S3</td><td>Unlimited, no provisioning</td><td>Scales automatically per prefix</td></tr>
<tr><td>Amazon EFS</td><td>Grows and shrinks automatically with the files</td><td>Elastic throughput scales automatically</td></tr>
<tr><td>Amazon EBS</td><td>You choose the size; it can be increased with Elastic Volumes but not decreased</td><td>Choose IOPS/throughput by volume type</td></tr>
<tr><td>Amazon FSx</td><td>Choose storage capacity and throughput capacity (can be increased later)</td><td>Based on the chosen configuration</td></tr></table>
<p>When the question says "unpredictable data growth" or "does not want to manage capacity" (scale to accommodate future needs), prefer S3 or EFS.</p>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>The BanhNgon platform lets thousands of partner bakeries upload product photos and videos. Minh stores everything in S3 with keys like <code>&lt;bakery-id&gt;/&lt;year&gt;/…</code>, so requests spread across many prefixes automatically. The app uploads long videos with multipart upload, and bakeries in Europe use the Transfer Acceleration endpoint. Customers view photos through CloudFront, so the bucket mostly answers only when the cache expires.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"shared file system", "multiple EC2 instances across AZs", Linux → <b>EFS</b>; Windows/SMB → <b>FSx for Windows File Server</b>.</li>
<li>"upload large files from around the world to one bucket" → <b>S3 Transfer Acceleration</b> + multipart upload.</li>
<li>"thousands of requests per second to S3" → spread keys across <b>many prefixes</b>.</li>
<li>"single-digit millisecond object access, same AZ as compute" → <b>S3 Express One Zone</b>.</li>
<li>"unpredictable growth, no capacity planning" → <b>S3</b> (object) or <b>EFS</b> (file).</li>
</ul></div>
`,summary:["Block (EBS, instance store) gives the lowest latency for one machine; file (EFS, FSx) is shared by many machines; object (S3) stores practically unlimited data through an API.","S3 scales per prefix: at least 3,500 write requests or 11,000 read requests per second per partitioned prefix; spread keys across many prefixes to increase throughput.","Multipart upload (recommended from about 100 MB, parts of 5 MiB–5 GiB, at most 10,000 parts) and byte-range fetches enable parallel transfers and per-part retries.","Transfer Acceleration speeds up long-distance uploads through edge locations; CloudFront speeds up distribution and caches content.","S3 Express One Zone: single-digit millisecond latency within one AZ, placed next to compute.","S3 and EFS scale automatically; for EBS and FSx you choose size/performance (which can be increased later)."],terms:[["object storage","storage of objects (S3)"],["block storage","storage of blocks (EBS, instance store)"],["file storage","shared file storage (EFS, FSx)"],["prefix","the leading part of an S3 key; the unit by which S3 scales requests"],["multipart upload","uploading an object in several parts in parallel"],["byte-range fetch","downloading a byte range of an object"],["S3 Transfer Acceleration","speeds up long-distance transfers to a bucket through edge locations"],["S3 Express One Zone","single-AZ storage class with single-digit millisecond latency"],["strong read-after-write consistency","a read right after a write always sees the new data"],["throughput","amount of data transferred per second (MB/s)"]]};
L.course["3-2"]={title:"Amazon EBS and instance store: choosing volumes by IOPS and throughput",goals:["Distinguish IOPS from throughput and know which workloads need which","Choose the right EBS volume type: gp3, gp2, io2 Block Express, io1, st1, sc1","Know when to use instance store and its risk of data loss","Understand the design limits: single AZ, Multi-Attach, EBS optimization, Elastic Volumes"],html:`
<h3>IOPS and throughput: two different measures</h3>
<p><b>IOPS</b> (input/output operations per second) is the number of read/write operations per second: it matters for transactional workloads made of very many small, random operations (OLTP databases). <b>Throughput</b> (MiB/s) is the amount of data transferred per second: it matters for workloads that read and write large blocks sequentially (big data, logs, data warehouses).</p>
<p>AWS divides EBS along exactly those two lines: <b>SSD</b> volumes are optimized for transactional workloads, with IOPS as the main measure; <b>HDD</b> volumes are optimized for large streaming workloads, with throughput as the main measure.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>IOPS is like the number of delivery trips a courier makes per hour; throughput is like the total kilograms of goods delivered per hour. Delivering a thousand small envelopes needs many trips (IOPS). Moving a few huge crates needs a big truck (throughput).</p>
</div>

<h3>EBS volume types</h3>
<table><tr><th>Type</th><th>Maximum performance per volume</th><th>Use when</th></tr>
<tr><td><b>gp3</b> (General Purpose SSD)</td><td>80,000 IOPS, 2,000 MiB/s; 1 GiB–64 TiB</td><td>The default for most workloads: boot, dev/test, medium databases</td></tr>
<tr><td><b>gp2</b> (previous generation)</td><td>16,000 IOPS, 250 MiB/s</td><td>Older systems; IOPS depends on size</td></tr>
<tr><td><b>io2 Block Express</b> (Provisioned IOPS SSD)</td><td>256,000 IOPS, 4,000 MiB/s; 4 GiB–64 TiB</td><td>Critical databases that need consistent sub-millisecond latency, 99.999% durability</td></tr>
<tr><td><b>io1</b></td><td>64,000 IOPS, 1,000 MiB/s</td><td>The previous generation of io2</td></tr>
<tr><td><b>st1</b> (Throughput Optimized HDD)</td><td>500 MiB/s, 500 IOPS</td><td>Big data, data warehouses, log processing: sequential reads, frequent access</td></tr>
<tr><td><b>sc1</b> (Cold HDD)</td><td>250 MiB/s, 250 IOPS</td><td>Infrequently accessed data that needs the lowest storage cost</td></tr></table>
<p>HDD volumes (st1, sc1) <b>cannot be used as boot volumes</b> and range from 125 GiB to 16 TiB.</p>

<h3>gp3 vs gp2: decoupling performance from capacity</h3>
<p><b>gp3</b> always has a baseline of <b>3,000 IOPS and 125 MiB/s</b>, included in the storage price, <b>regardless of size</b>. If you need more, you buy additional IOPS and throughput independently of capacity.</p>
<p>With <b>gp2</b>, IOPS is tied to capacity: <b>3 IOPS per GiB</b>, and small volumes use burst credits to rise temporarily to 3,000 IOPS. To get more IOPS on gp2 you must increase capacity even if you do not need the space. That is why the answer to "increase performance without increasing capacity, most cost-effectively" is usually <b>migrate from gp2 to gp3</b>.</p>
<p>The EBS documentation now also describes <b>Adaptive Volumes</b> (gp3a, io2a), which bill only for the capacity actually used. This is a new feature; know the main idea, but exam questions still revolve mostly around gp3, io2, st1, and sc1.</p>

<h3>Provisioned IOPS: when you actually need io2</h3>
<p>Choose <b>io2 Block Express</b> when the question has one of these signals: you need <b>more than 80,000 IOPS</b> or more than 2,000 MiB/s on one volume; you need <b>consistent sub-millisecond</b> latency; a critical database (SAP HANA, Oracle, SQL Server) needs sustained IOPS; you need higher volume durability. The 256,000 IOPS level is achievable only on <b>Nitro</b> instances.</p>
<p>To use all the IOPS you pay for, the instance must be <b>EBS-optimized</b> (dedicated bandwidth to EBS), and the instance type itself also has its own IOPS/throughput ceiling. A very fast volume attached to a small instance will be throttled by the instance.</p>

<h3>Instance store: fastest but temporary</h3>
<p><b>Instance store</b> is disk physically attached to the host computer that runs the instance. It delivers very high IOPS and very low latency at <b>no extra cost</b> (it is included in the instance price). Only some instance types have it.</p>
<p>Data on instance store <b>persists through a reboot</b>, but is <b>lost when the instance is stopped, hibernated, or terminated</b> (and when the underlying disk fails). So use it only for buffers, caches, scratch, temporary data, or data that is replicated elsewhere (for example across the nodes of a distributed cluster).</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>If the question describes "extremely high IOPS for temporary data that can be recreated", instance store is the cheapest and fastest answer. But if it adds "the data must survive an instance stop", instance store is immediately wrong and you must use EBS.</p>
</div>

<h3>EBS design limits</h3>
<ul>
<li><b>Single AZ</b>: a volume can be attached only to instances in the same AZ. To move to another AZ, create a snapshot and then create a new volume from it. (The documentation now also offers a Multi-AZ volume option for gp3 and io2 that replicates synchronously to a second AZ.)</li>
<li><b>Multi-Attach</b>: only <b>Provisioned IOPS</b> volumes (io1, io2) can be attached to several instances at once, up to 16 Nitro instances <b>in the same AZ</b>, and the application must manage concurrent writes itself (cluster-aware). This is not a "shared file system": if you need to share files, use EFS/FSx.</li>
<li><b>Elastic Volumes</b>: increase the size, change the type, or change IOPS/throughput while the volume is in use, with no downtime. You cannot decrease the size.</li>
<li><b>RAID 0</b> combines several volumes to exceed the performance ceiling of one volume (the trade-off: if one volume fails, the whole array fails).</li>
</ul>

<h3>Snapshots and initialization performance</h3>
<p>Snapshots are stored in S3 incrementally (only the changed blocks). A volume created from a snapshot is loaded gradually (lazy loading), so the first read of each block can be slow. When you need full performance immediately (for example when rebuilding environments while scaling or restoring), enable <b>Fast Snapshot Restore</b> for that snapshot.</p>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's old reporting system runs self-managed PostgreSQL on EC2 with a 500 GiB gp2 volume and hits I/O bottlenecks at peak hours. Instead of growing it to 2 TiB just to get more IOPS, Minh switches to gp3 with Elastic Volumes (no downtime) and sets 9,000 IOPS. The image-processing cluster writes temporary files to NVMe instance store: fast, free, and losing them does not matter because the original images are in S3.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"sustained IOPS", "sub-millisecond latency", "mission-critical database" → <b>io2 Block Express</b>.</li>
<li>"general purpose", "cost-effective", "increase IOPS without increasing size" → <b>gp3</b>.</li>
<li>"large sequential", "throughput-intensive", "big data, log processing", "frequently accessed" → <b>st1</b>; "infrequently accessed, lowest cost" → <b>sc1</b>.</li>
<li>"temporary data", "highest IOPS", "data can be lost" → <b>instance store</b>.</li>
<li>"attach one volume to several instances in the same AZ" → <b>io1/io2 Multi-Attach</b>; different AZs or file sharing → <b>EFS</b>.</li>
</ul></div>
`,summary:["SSD (gp3, io2) is optimized for IOPS in transactional workloads; HDD (st1, sc1) is optimized for throughput in sequential workloads and cannot be a boot volume.","gp3 has a baseline of 3,000 IOPS and 125 MiB/s regardless of size, and extra performance is bought independently of capacity (up to 80,000 IOPS, 2,000 MiB/s); gp2 gives 3 IOPS per GiB.","io2 Block Express: up to 256,000 IOPS, 4,000 MiB/s, sub-millisecond latency, for critical databases.","Instance store is free and the fastest but loses data on stop, hibernate, or terminate; data is kept only through a reboot.","EBS lives in one AZ; Multi-Attach is available only on io1/io2, for up to 16 instances in the same AZ.","Elastic Volumes lets you increase size and change type and performance with no downtime; you cannot decrease size."],terms:[["IOPS","number of read/write operations per second"],["throughput","amount of data transferred, in MiB per second"],["General Purpose SSD (gp3)","general-purpose SSD whose performance is decoupled from capacity"],["Provisioned IOPS SSD (io2)","SSD with provisioned IOPS for critical databases"],["Throughput Optimized HDD (st1)","HDD optimized for throughput on sequential data"],["Cold HDD (sc1)","lowest-cost HDD for infrequently accessed data"],["instance store","temporary disk physically attached to the host"],["EBS Multi-Attach","attaching one io1/io2 volume to several instances in the same AZ"],["EBS-optimized instance","instance with dedicated bandwidth to EBS"],["Elastic Volumes","changing a volume's size, type, and performance while it is in use"]]};
L.course["3-3"]={title:"Shared file storage: Amazon EFS and the Amazon FSx family",goals:["Configure Amazon EFS correctly for the workload: performance mode and throughput mode","Distinguish the four Amazon FSx file systems and the keywords that identify each one","Choose a file system by protocol (NFS, SMB, Lustre, iSCSI) and operating system","Design file storage for HPC and machine learning together with Amazon S3"],html:`
<h3>When you need a shared file system</h3>
<p>A fleet of web servers behind a load balancer needs to read a shared upload directory; an analytics team needs to open the same dataset; a legacy application writes files by path and its code cannot be changed to call the S3 API. That is when you need <b>file storage</b>: many machines mount it at the same time, with a directory tree, POSIX or NTFS permissions, and file locking.</p>
<p>AWS has two families: <b>Amazon EFS</b> (NFS for Linux, serverless, scales automatically) and <b>Amazon FSx</b> (four familiar file systems that AWS operates for you).</p>

<h3>Amazon EFS: serverless NFS for Linux</h3>
<ul>
<li>The <b>NFSv4</b> protocol (4.0 and 4.1). <b>EC2 instances running Windows are not supported</b>.</li>
<li><b>Regional</b> file systems store data across multiple AZs (recommended); <b>One Zone</b> is cheaper but uses only one AZ.</li>
<li>Each AZ has one <b>mount target</b>; EC2, ECS, EKS, and Lambda in different AZs can all mount the file system.</li>
<li>Capacity <b>grows and shrinks automatically</b> with your files, with no advance provisioning.</li>
<li>It can be accessed from on premises over Direct Connect or Site-to-Site VPN.</li>
</ul>
<div class="box idea"><b>🧠 In plain terms</b>
<p>EFS is like a network drive that "stretches like a rubber band": add files and the drive grows, delete them and it shrinks, and every Linux machine in the VPC can plug in and share it.</p>
</div>

<h3>Configuring EFS performance</h3>
<p><b>Performance mode</b>: <i>General Purpose</i> (the default, lowest latency) and <i>Max I/O</i> (previous generation, higher latency). AWS now recommends <b>always using General Purpose</b>.</p>
<p><b>Throughput mode</b> determines the throughput you get:</p>
<table><tr><th>Mode</th><th>How it works</th><th>Use when</th></tr>
<tr><td><b>Elastic</b> (recommended, default)</td><td>Scales up and down automatically with demand; you pay for the amount of data read and written</td><td>Spiky, unpredictable workloads</td></tr>
<tr><td><b>Provisioned</b></td><td>You set a fixed throughput level, independent of storage size</td><td>You know your requirements and they are steady</td></tr>
<tr><td><b>Bursting</b></td><td>Throughput scales with the amount of data stored, with burst credits</td><td>You want throughput to grow with the amount of data</td></tr></table>
<div class="box trap"><b>⚠️ Common trap</b>
<p>A Bursting file system that holds little data but is read and written heavily will <b>run out of burst credits</b> and slow down dramatically. The right fix is to switch to <b>Elastic</b> (or Provisioned) throughput, not to "add dummy files to make it bigger" or to switch to Max I/O.</p>
</div>

<h3>Amazon FSx for Windows File Server</h3>
<p>A real Windows file server operated by AWS: the <b>SMB</b> protocol, integration with <b>Microsoft Active Directory</b> for authentication, support for NTFS ACLs, DFS Namespaces, and shadow copies. It comes in Single-AZ and <b>Multi-AZ</b> (a standby file server in another AZ with automatic failover). It is the answer to every "lift-and-shift a Windows application that needs shared storage", "SMB", or "home directories for AD users" question.</p>

<h3>Amazon FSx for Lustre</h3>
<p><b>Lustre</b> is a parallel file system for speed-critical workloads: <b>HPC, machine learning, video processing, financial modeling</b>. It delivers sub-millisecond latency, throughput of up to multiple TB per second, and millions of IOPS; it is POSIX-compliant, so Linux applications can use it right away.</p>
<p>The frequently tested point: <b>linking to S3</b>. When linked to a bucket, FSx for Lustre presents S3 objects as files, loads data when it is read, and can write results back to S3. The design pattern: data lives long term in S3 (cheap), and when you need to compute you spin up Lustre to process it very quickly.</p>
<ul>
<li><b>Scratch</b>: temporary storage and short-term processing; data is not replicated and is lost if a file server fails.</li>
<li><b>Persistent</b>: long-term storage; data is replicated and a failed file server is replaced automatically.</li>
</ul>

<h3>FSx for NetApp ONTAP and FSx for OpenZFS</h3>
<table><tr><th>File system</th><th>Protocols</th><th>Keywords in the question</th></tr>
<tr><td><b>FSx for NetApp ONTAP</b></td><td>NFS, SMB, iSCSI (multi-protocol)</td><td>Already using NetApp on premises; both Linux and Windows need to access the same data; SnapMirror, deduplication, compression</td></tr>
<tr><td><b>FSx for OpenZFS</b></td><td>NFS</td><td>Already using ZFS or a Linux file server; needs very low latency, snapshots, clones</td></tr></table>
<p>The rule: to move an existing storage system to AWS with the <b>fewest changes</b>, choose the FSx file system from the same "family" as that system.</p>

<h3>Quick selection table for file storage</h3>
<table><tr><th>Requirement</th><th>Choose</th></tr>
<tr><td>Linux, NFS, multiple AZs, scales automatically, least operational effort</td><td>Amazon EFS</td></tr>
<tr><td>Windows, SMB, Active Directory</td><td>FSx for Windows File Server</td></tr>
<tr><td>HPC/ML, parallel, processing data in S3</td><td>FSx for Lustre</td></tr>
<tr><td>Both NFS and SMB (and iSCSI) on the same data; NetApp</td><td>FSx for NetApp ONTAP</td></tr>
<tr><td>ZFS, NFS with ultra-low latency</td><td>FSx for OpenZFS</td></tr>
<tr><td>Containers (ECS/EKS/Fargate) or Lambda need durable shared file storage</td><td>Amazon EFS</td></tr></table>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's content management portal runs on 6 Linux EC2 instances in 3 AZs that all read and write the <code>/media</code> directory: Minh uses EFS Regional with Elastic throughput because traffic spikes every holiday season. The accounting department still uses Windows software that needs a <code>\\\\share</code> drive and AD sign-in: FSx for Windows File Server Multi-AZ. The data science team trains a cake recommendation model on 40 TB of images in S3: an FSx for Lustre scratch file system linked to the bucket, deleted when the job finishes.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"POSIX", "NFS", "Linux instances in multiple AZs", "scales automatically" → <b>EFS</b>.</li>
<li>"SMB", "Windows", "Active Directory", "DFS" → <b>FSx for Windows File Server</b>.</li>
<li>"HPC", "parallel file system", "sub-millisecond", "process data in S3" → <b>FSx for Lustre</b>.</li>
<li>"multi-protocol NFS and SMB", "NetApp" → <b>FSx for NetApp ONTAP</b>.</li>
<li>"EFS throughput drops after burst credits are used" → switch to <b>Elastic throughput</b>.</li>
</ul></div>
`,summary:["EFS: NFSv4 for Linux, Regional across multiple AZs, capacity scales automatically; it cannot be used with Windows EC2 instances.","EFS: always use the General Purpose performance mode; Elastic throughput for spiky workloads, Provisioned when you know your requirements, Bursting when you want throughput to follow storage size.","FSx for Windows File Server: SMB + Active Directory, with a Multi-AZ option.","FSx for Lustre: a parallel file system for HPC/ML with sub-millisecond latency, linked directly to an S3 bucket; scratch for temporary use, persistent for long-term use.","FSx for NetApp ONTAP: multi-protocol NFS/SMB/iSCSI; FSx for OpenZFS: very low-latency NFS for ZFS/Linux systems.","To migrate with the fewest changes, choose the FSx file system from the same family as the storage system you use today."],terms:[["NFS","file sharing protocol for Linux/Unix"],["SMB","file sharing protocol for Windows"],["mount target","the EFS mount point in each AZ"],["Elastic throughput","EFS throughput that scales automatically with demand"],["Provisioned throughput","fixed EFS throughput that you set"],["burst credits","temporary performance credits in Bursting mode"],["parallel file system","a parallel file system (Lustre) for HPC"],["scratch file system","a temporary, non-replicated Lustre file system"],["multi-protocol access","accessing the same data over NFS and SMB"],["POSIX-compliant","conforming to the Linux/Unix file standard"]]};
L.course["3-4"]={title:"Hybrid storage and data transfer: Storage Gateway, DataSync, Snow Family, Transfer Family",goals:["Choose the right type of AWS Storage Gateway for hybrid storage needs","Distinguish AWS DataSync (moving data) from Storage Gateway (ongoing access from on premises)","Estimate when to transfer online and when you must transfer offline, based on data size and bandwidth","Know the role of AWS Transfer Family and AWS Snow Family in exam questions"],html:`
<h3>Two different problems: "sharing" and "moving"</h3>
<p>Companies with their own data center usually have two needs:</p>
<ul>
<li><b>Hybrid storage</b>: on-premises applications keep running, but the data lives (or is backed up) on AWS. You need a "bridge" that works continuously → <b>AWS Storage Gateway</b>.</li>
<li><b>Data transfer / migration</b>: copy a large amount of data to AWS once or on a schedule → <b>AWS DataSync</b> (online), <b>AWS Snow Family</b> (offline), <b>AWS Transfer Family</b> (partners send files over SFTP).</li>
</ul>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Storage Gateway is like the tap connecting your house to the city reservoir: turn it on and use it, while the water actually sits in the reservoir. DataSync is like a tanker truck on the highway carrying water from your well to the reservoir. Snow Family is for when the road is too narrow: you load the water into containers and ship them by post.</p>
</div>

<h3>AWS Storage Gateway: four gateway types</h3>
<p>A gateway is a virtual machine (VMware ESXi, Hyper-V, KVM), a hardware appliance, or an EC2 instance. On-premises applications talk to it using standard storage protocols while the data is pushed to AWS; the gateway keeps a <b>local cache</b> for fast access.</p>
<table><tr><th>Type</th><th>On-premises protocol</th><th>Where the data lives</th><th>Use when</th></tr>
<tr><td><b>Amazon S3 File Gateway</b></td><td>NFS, SMB</td><td>Objects in S3 (each file = one object)</td><td>Replacing file servers with S3; getting files into S3 for analytics; file-based backups</td></tr>
<tr><td><b>Volume Gateway – cached</b></td><td>iSCSI</td><td>Primary data in S3, frequently accessed data cached locally</td><td>Reducing on-premises storage while keeping fast access to frequently used data</td></tr>
<tr><td><b>Volume Gateway – stored</b></td><td>iSCSI</td><td>All data on premises, asynchronous snapshots to S3</td><td>Low latency for the entire dataset, offsite backups</td></tr>
<tr><td><b>Tape Gateway</b></td><td>iSCSI VTL (virtual tape library)</td><td>S3, with long-term archiving in S3 Glacier</td><td>Replacing physical tapes while keeping the existing backup software</td></tr></table>
<p><b>Amazon FSx File Gateway</b> (a local cache for FSx for Windows File Server) <b>is no longer available to new customers</b>; you may still see the name in older material.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Keep the existing tape backup software" → Tape Gateway. "The application needs iSCSI block storage" → Volume Gateway. "Users open files over SMB/NFS, and the data must become S3 objects for other services to use" → S3 File Gateway. These three questions differ only in the protocol.</p>
</div>

<h3>AWS DataSync: online data transfer</h3>
<p><b>DataSync</b> copies files and objects between on-premises storage (NFS, SMB, HDFS, object storage), other clouds, and AWS storage services (S3, EFS, all FSx types), and between AWS services.</p>
<ul>
<li>Install a <b>DataSync agent</b> on premises (no agent is needed when transferring between AWS services in the same account).</li>
<li>A purpose-built protocol with parallel, multi-threaded transfers makes it faster than homegrown tools.</li>
<li>It encrypts data in transit automatically and <b>always verifies data integrity</b>.</li>
<li><b>Schedule</b> recurring runs, <b>filter</b> files, and <b>limit bandwidth</b> so it does not take over the link during business hours.</li>
<li>It preserves file metadata and permissions.</li>
</ul>
<p>Quick comparison: <b>DataSync = move/synchronize</b> (done when the job finishes). <b>Storage Gateway = ongoing access</b>. A common pattern: use DataSync to move existing data to S3, then use S3 File Gateway so on-premises users can keep working.</p>

<h3>Doing the math: online or offline?</h3>
<p>The exam gives you the data size and bandwidth so you can estimate yourself. Rule of thumb: a 1 Gbps link at full capacity moves about 10 TB per day; 100 Mbps moves about 1 TB per day.</p>
<table><tr><th>Scenario</th><th>Choose</th></tr>
<tr><td>50 TB, 1 Gbps link, 2-week deadline</td><td>DataSync over Direct Connect or the internet</td></tr>
<tr><td>80 TB, shared 100 Mbps link, 1-week deadline</td><td>Offline device (Snowball Edge)</td></tr>
<tr><td>Nightly synchronization of a few hundred GB of changes</td><td>Scheduled DataSync</td></tr>
<tr><td>Locations without reliable connectivity (ships, mines, remote areas)</td><td>Snowball Edge</td></tr></table>

<h3>AWS Snow Family</h3>
<p>The exam guide still lists <b>AWS Snow Family</b>. The remaining device is <b>AWS Snowball Edge</b>: a rugged box with storage and compute that AWS ships to you; you copy your data onto it and ship it back so AWS can load it into S3. There are two configurations: <b>Storage Optimized 210 TB</b> and <b>Compute Optimized</b> (runs EC2 at the edge without connectivity). Data is always encrypted.</p>
<p>A practical note: AWS documentation now states that Snowball Edge is <b>no longer available to new customers</b>, and the product page announces the end of support in commercial Regions from December 31, 2026. AWS suggests DataSync for online transfers, <b>AWS Data Transfer Terminal</b> (physical locations where you bring your storage devices to upload over high-speed connections) for physical transfers, and AWS Outposts for edge computing. For the exam, still understand Snow Family in the classic sense: <b>offline transfer when the data is too large for the available bandwidth</b>.</p>

<h3>AWS Transfer Family: SFTP/FTPS/FTP/AS2 into S3 or EFS</h3>
<p>Your partners are used to sending files over <b>SFTP</b> and do not want to change. <b>AWS Transfer Family</b> gives you a fully managed SFTP, FTPS, FTP, or AS2 endpoint that stores files directly in <b>Amazon S3</b> or <b>Amazon EFS</b>. You keep the same hostname (through Route 53) and user accounts (service managed or your own identity provider), so partners do not have to change anything. The endpoint can be public or inside a VPC.</p>

<h3>Securing the data ingestion point</h3>
<ul>
<li>DataSync and Storage Gateway support <b>VPC endpoints</b> so data does not traverse the public internet (combined with Direct Connect/VPN).</li>
<li>Transfer Family endpoints in a VPC: restrict sources with security groups; FTP can be used only with internal VPC endpoints, not internet-facing ones.</li>
<li>Encrypt the destination data with SSE-S3/SSE-KMS; grant write access through a least-privilege IAM role.</li>
</ul>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon acquires a bakery chain with a 30 TB file server in Da Nang and a 500 Mbps link. Minh installs a DataSync agent, limits bandwidth during the day, and runs at full speed at night: it finishes in about two weeks, with data integrity verified automatically. Afterward, staff there still open their <code>S:</code> drive as before through S3 File Gateway. The flour suppliers keep sending invoices over SFTP, now to a Transfer Family endpoint that writes directly to S3.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"on-premises applications need NFS/SMB access to data stored in S3", "local cache" → <b>S3 File Gateway</b>.</li>
<li>"iSCSI block volumes backed by AWS" → <b>Volume Gateway</b>; "replace physical tapes" → <b>Tape Gateway</b>.</li>
<li>"migrate/replicate file data online", "scheduled", "data integrity verification" → <b>DataSync</b>.</li>
<li>"limited bandwidth", "petabytes/tens of TB within days", "no connectivity" → <b>Snow Family (Snowball Edge)</b>.</li>
<li>"partners use SFTP, no changes on their side" → <b>AWS Transfer Family</b>.</li>
</ul></div>
`,summary:["Storage Gateway = an always-on bridge: S3 File Gateway (NFS/SMB → S3 objects), Volume Gateway (iSCSI; cached or stored), Tape Gateway (VTL → S3 Glacier).","DataSync = online transfer/synchronization: on-premises agent, parallel, encrypted, always verifies integrity, supports scheduling and bandwidth limits.","Compare data size with bandwidth: 1 Gbps ≈ 10 TB/day; if the deadline cannot be met, transfer offline with Snowball Edge.","Snowball Edge comes in Storage Optimized 210 TB and Compute Optimized configurations; it is no longer available to new customers but is still in exam scope.","Transfer Family provides managed SFTP, FTPS, FTP, and AS2, storing files in S3 or EFS with no changes for partners.","FSx File Gateway is no longer available to new customers."],terms:[["hybrid storage","storage spanning on premises and the cloud"],["S3 File Gateway","gateway that turns NFS/SMB files into S3 objects"],["Volume Gateway","gateway that provides iSCSI volumes stored on AWS"],["cached volumes","primary data in S3, frequently used data cached locally"],["stored volumes","all data on premises, with snapshots to S3"],["virtual tape library (VTL)","Tape Gateway's virtual tape library"],["DataSync agent","virtual machine that reads on-premises data for DataSync"],["bandwidth throttling","limiting bandwidth during transfers"],["offline data transfer","transferring data with physical devices"],["SFTP","file transfer protocol over SSH"]]};

L.course["3-5"]={title:"Choosing high-performing compute: EC2, Lambda, containers, AWS Batch, Amazon EMR",goals:["Choose the EC2 instance family and networking features (placement groups, ENA, EFA) for a workload","Size AWS Lambda: memory, run time, concurrency","Tell Amazon ECS, Amazon EKS and AWS Fargate apart and know when to use each","Recognize the problems that AWS Batch and Amazon EMR solve","Know the edge compute options: Local Zones, Wavelength, Outposts, edge functions"],html:`
<h3>The AWS compute map</h3>
<table><tr><th>Option</th><th>You manage</th><th>Good for</th></tr>
<tr><td><b>Amazon EC2</b></td><td>OS, patching, scaling</td><td>Full control, legacy software, bring-your-own licenses, GPU, HPC</td></tr>
<tr><td><b>Containers on ECS/EKS + EC2</b></td><td>The EC2 cluster that runs the containers</td><td>Microservices that need host customization, GPUs, best price for steady load</td></tr>
<tr><td><b>AWS Fargate</b></td><td>Only the container image and task configuration</td><td>Containers without managing servers</td></tr>
<tr><td><b>AWS Lambda</b></td><td>Only the code</td><td>Event-driven processing, short runs, spiky load</td></tr>
<tr><td><b>AWS Batch</b></td><td>Job definitions and queues</td><td>Batch jobs, long runs, no immediate response needed</td></tr>
<tr><td><b>Amazon EMR</b></td><td>Cluster configuration, Spark/Hadoop code</td><td>Big data processing with open-source frameworks</td></tr></table>
<p>"LEAST operational overhead" questions lean toward the bottom of the table (serverless/managed); "needs OS control" or "no application changes" leans toward EC2.</p>

<h3>EC2 instance families</h3>
<table><tr><th>Family</th><th>Examples</th><th>Workload</th></tr>
<tr><td>General purpose</td><td>M, T</td><td>Balanced CPU/memory/network: web servers, app servers, dev environments</td></tr>
<tr><td>Compute optimized</td><td>C</td><td>CPU-heavy: batch, video encoding, game servers, scientific modeling</td></tr>
<tr><td>Memory optimized</td><td>R, X</td><td>Large data sets processed in memory: in-memory databases, caches, real-time analytics</td></tr>
<tr><td>Storage optimized</td><td>I, D</td><td>Very high sequential read/write or IOPS on local disks: NoSQL, data warehouses, HDFS</td></tr>
<tr><td>Accelerated computing</td><td>P, G</td><td>GPUs/accelerators: ML training, graphics rendering</td></tr>
<tr><td>HPC optimized</td><td>Hpc</td><td>Large-scale simulations, tightly coupled computing</td></tr></table>
<p><b>Burstable (T family)</b> instances have a CPU baseline and earn <b>CPU credits</b> while idle to spend at peaks. They suit low load with occasional spikes. For sustained high CPU, choose M or C, because T instances in unlimited mode are charged extra when they stay above the baseline for long periods.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Choosing an instance is like choosing a vehicle: a heavy truck (memory), a race car (compute), a specialized refrigerated truck (GPU), a fuel-efficient scooter for small errands (T). There is no "best" vehicle, only the right one for the job.</p>
</div>

<h3>Placement groups and high-speed networking</h3>
<table><tr><th>Placement group</th><th>Placement</th><th>Use when</th></tr>
<tr><td><b>Cluster</b></td><td>Instances close together in <b>one AZ</b></td><td>Low network latency and high throughput between nodes are needed: HPC</td></tr>
<tr><td><b>Partition</b></td><td>Groups on separate racks; up to <b>7 partitions per AZ</b></td><td>Large distributed systems (HDFS, HBase, Cassandra): a rack failure affects only one partition</td></tr>
<tr><td><b>Spread</b></td><td>Each instance on distinct hardware; up to <b>7 running instances per AZ</b></td><td>A few critical instances that must be kept apart</td></tr></table>
<p><b>Enhanced networking (ENA)</b> provides network speeds of up to 100 Gbps on supported instances at no extra charge. <b>Elastic Fabric Adapter (EFA)</b> is a network device for AI/ML and HPC that lets MPI applications bypass the OS kernel (OS-bypass) for ultra-low-latency node-to-node communication. The classic HPC recipe: <b>cluster placement group + EFA + FSx for Lustre</b>.</p>

<h3>Sizing AWS Lambda</h3>
<ul>
<li><b>Memory</b>: 128 MB to 10,240 MB. Lambda allocates <b>CPU in proportion to memory</b>, so the fix for a slow CPU-bound function is to <b>increase memory</b>. Running faster can even lower the total cost.</li>
<li><b>Run time</b>: the documentation currently states a maximum of <b>30 minutes</b> per invocation (up from 15 minutes previously). Anything longer → Fargate, AWS Batch, or split it up with Step Functions.</li>
<li><b>Ephemeral storage /tmp</b>: 512 MB to 10,240 MB.</li>
<li><b>Concurrency</b>: by default 1,000 concurrent executions per Region (can be increased). <i>Reserved concurrency</i> both reserves a share for a function and caps it. <i>Provisioned concurrency</i> pre-initializes execution environments to <b>reduce cold starts</b> for APIs that need consistent latency.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>Lambda is not always "the least operations and correct". Jobs that run for hours, need GPUs, or need long-lived connections do not fit Lambda. And when Lambda floods RDS with thousands of connections, the problem is the database: add <b>RDS Proxy</b> (lesson 3-7); do not increase memory.</p>
</div>

<h3>Containers: ECS, EKS and Fargate</h3>
<p><b>Amazon ECS</b> is the AWS container orchestration service: simple and deeply integrated with IAM, ALB and CloudWatch. <b>Amazon EKS</b> is managed Kubernetes: choose it when the team already uses Kubernetes, needs open-source tools/standards, or runs multi-cloud or on premises.</p>
<p>Both need a "place to run" containers: <b>EC2</b> (you manage the nodes; optimize price/GPU/customization) or <b>AWS Fargate</b> (serverless: no provisioning, configuring or scaling clusters of virtual machines). The question says "run containers without managing servers or clusters" → Fargate. The question says "migrate existing Kubernetes workloads with minimal changes" → EKS.</p>

<h3>AWS Batch: batch jobs</h3>
<p><b>AWS Batch</b> accepts jobs (packaged as containers) into a <b>job queue</b>, then automatically provisions compute (EC2, Spot, Fargate) based on the number and requirements of the jobs, and releases it when they finish. Use it for simulations, rendering, genomics processing, end-of-day risk analysis: work that is <b>long-running, non-interactive and high-volume</b>. Combine it with Spot Instances to cut costs, because the jobs can be rerun.</p>

<h3>Amazon EMR: big data clusters</h3>
<p><b>Amazon EMR</b> is a managed cluster platform for running <b>Apache Hadoop, Apache Spark</b>, Hive, Presto, and more. Choose EMR when the question names these frameworks, or says "migrate on-premises Hadoop cluster" or "petabyte-scale processing with existing Spark code".</p>
<ul>
<li>The <b>primary node</b> coordinates the cluster; <b>core nodes</b> run tasks and store HDFS; <b>task nodes</b> only compute and <b>do not store HDFS data</b> → the best fit for Spot.</li>
<li>Store data in S3 (EMRFS) instead of HDFS so you can shut the cluster down when the work is done (transient cluster).</li>
<li><b>EMR Serverless</b>: run Spark/Hive without managing a cluster.</li>
</ul>
<p>Tell them apart: <b>AWS Glue</b> is serverless ETL (less to operate), <b>Athena</b> is ad-hoc SQL queries on S3, <b>EMR</b> is for when you need control over the framework and cluster (lesson 3-11).</p>

<h3>Edge compute and distributed computing</h3>
<table><tr><th>Service</th><th>What it is</th><th>Keywords</th></tr>
<tr><td><b>CloudFront Functions</b></td><td>Lightweight JavaScript running at edge locations, viewer events only, millions of requests per second, sub-millisecond</td><td>Header manipulation, redirects, cache key normalization</td></tr>
<tr><td><b>Lambda@Edge</b></td><td>Node.js/Python, runs on both viewer and origin events, arbitrary network calls, body access</td><td>Complex authentication, content modification, calling external services at the edge</td></tr>
<tr><td><b>AWS Local Zones</b></td><td>Places compute and storage near large population and industry centers</td><td>Very low latency for users in a specific city</td></tr>
<tr><td><b>AWS Wavelength</b></td><td>AWS compute/storage placed at the edge of telecommunications carriers' networks</td><td>Mobile applications that need ultra-low latency over carrier networks (5G)</td></tr>
<tr><td><b>AWS Outposts</b></td><td>AWS infrastructure placed in your data center</td><td>Local processing, local data residency</td></tr></table>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>The cake ordering API runs containers on ECS with Fargate. The thumbnail function is Lambda: at first it took 8 seconds at 512 MB; Minh raised it to 2,048 MB and it now takes 2 seconds at almost the same cost. Every night, 20,000 ingredient demand forecasting jobs, one per shop, run on AWS Batch with Spot. The data team has existing Spark code, so it runs on EMR, with task nodes on Spot and data kept in S3.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"tightly coupled HPC", "low-latency node-to-node" → <b>cluster placement group + EFA</b>.</li>
<li>"Lambda function is CPU-bound and slow" → <b>increase memory</b>; "cold start latency" → <b>provisioned concurrency</b>.</li>
<li>"containers", "no servers to manage" → <b>Fargate</b>; "Kubernetes" → <b>EKS</b>.</li>
<li>"batch jobs", "queue", "long-running, non-interactive" → <b>AWS Batch</b>.</li>
<li>"Hadoop", "Spark", "Hive" → <b>Amazon EMR</b>.</li>
<li>"single-digit millisecond latency for users in a specific metro" → <b>Local Zones</b>; "mobile carrier network" → <b>Wavelength</b>.</li>
</ul></div>
`,summary:["Choose the instance family by the bottleneck resource: C for CPU, R/X for memory, I/D for local disk, P/G for GPU, T for low load with occasional spikes.","Cluster placement group (one AZ) for low network latency; partition (up to 7 partitions per AZ) for distributed systems; spread (up to 7 instances per AZ) for a few critical instances. EFA for HPC/MPI.","Lambda: memory 128–10,240 MB, with CPU scaling with memory; up to 30 minutes per invocation; provisioned concurrency reduces cold starts.","ECS is the AWS container orchestrator, EKS is managed Kubernetes; Fargate runs containers without managing servers.","AWS Batch runs batch jobs through job queues and provisions compute automatically; EMR runs Hadoop/Spark, and task nodes store no HDFS data, so they suit Spot.","Edge: CloudFront Functions for lightweight processing, Lambda@Edge for complex logic; Local Zones, Wavelength and Outposts bring compute close to users."],terms:[["compute optimized","instances optimized for CPU"],["memory optimized","instances optimized for memory"],["burstable performance","performance that bursts using CPU credits (T family)"],["cluster placement group","instances placed close together in one AZ"],["Elastic Fabric Adapter (EFA)","network device for HPC/ML with OS-bypass"],["provisioned concurrency","pre-initialized Lambda environments that reduce cold starts"],["cold start","latency of initializing an execution environment for the first time"],["container orchestration","coordinating containers (ECS, EKS)"],["job queue","AWS Batch queue of jobs"],["task node","EMR node that only computes and stores no HDFS data"],["tightly coupled workload","workload whose nodes communicate constantly (HPC)"]]};
L.course["3-6"]={title:"Scaling and decoupling: Auto Scaling, queues, publish/subscribe",goals:["Choose the right scaling policy type: target tracking, step, scheduled, predictive","Choose the metric and conditions to scale on, including scaling on queue depth","Use queues (SQS) and publish/subscribe (SNS) so components scale independently","Tell Amazon EC2 Auto Scaling, AWS Auto Scaling and Application Auto Scaling apart","Shorten scale-out time with warm pools, prebuilt AMIs and scheduled scaling"],html:`
<h3>Scale up or scale out?</h3>
<p><b>Vertical scaling</b> (scale up) means switching to a larger instance: simple, but it has a ceiling and usually needs downtime. <b>Horizontal scaling</b> (scale out) means adding instances: almost no ceiling and better fault tolerance, but the application must be <b>stateless</b> (no state kept on individual machines). Sessions belong in ElastiCache or DynamoDB, and shared files in S3/EFS.</p>
<p><b>Elasticity</b> means scaling out when load rises <i>and</i> scaling back in when load falls, automatically. This is what the exam means when it says "elastic compute".</p>

<h3>Amazon EC2 Auto Scaling: policy types</h3>
<table><tr><th>Policy</th><th>How it works</th><th>Use when</th></tr>
<tr><td><b>Target tracking</b></td><td>Keeps a metric near a target value (for example, average CPU at 50%) and creates the CloudWatch alarms for you. Like a thermostat</td><td>The default choice; recommended by AWS</td></tr>
<tr><td><b>Step scaling</b></td><td>Adds/removes capacity in steps depending on how far the alarm you created is breached</td><td>You need different responses by severity (small breach add 1, large breach add 5)</td></tr>
<tr><td><b>Simple scaling</b></td><td>One adjustment, then waits for a cooldown (default 300 seconds)</td><td>Legacy, rarely used</td></tr>
<tr><td><b>Scheduled scaling</b></td><td>Sets min/max/desired at predefined times (cron)</td><td>Peak times known in advance: 8 AM on Mondays, sale days</td></tr>
<tr><td><b>Predictive scaling</b></td><td>Analyzes load history to find daily/weekly cycles, forecasts, and adds capacity <i>before</i> the load arrives</td><td>Cyclical load, applications that take a long time to start</td></tr></table>
<p>They can be combined: scheduled or predictive handles the foreseeable part, target tracking handles surprises.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Target tracking is an air conditioner set to 25 degrees: it runs hard when hot and eases off when cool. Scheduled is setting a timer to turn the air conditioner on before guests arrive. Predictive is an air conditioner that learns "it gets busy at 2 PM every afternoon" and turns itself on in advance.</p>
</div>

<h3>Choosing a scaling metric</h3>
<ul>
<li><b>Average CPU</b> (ASGAverageCPUUtilization): suits CPU-heavy workloads.</li>
<li><b>ALBRequestCountPerTarget</b>: requests per target, suits the web tier when CPU does not reflect load accurately.</li>
<li><b>Network in/out</b>: data transfer workloads.</li>
<li><b>Custom metric</b>: connection count, queue depth, memory (requires the CloudWatch agent because memory is not a default EC2 metric).</li>
</ul>
<p>Rule: the metric must <b>change in proportion to the number of instances</b>. Add instances and average CPU drops: good. But "total requests to the ALB" does not change when you add instances: do not use it directly for target tracking.</p>

<h3>Scaling on a queue: backlog per instance</h3>
<p>For workers reading from SQS, CPU does not tell you how much work is waiting. AWS recommends target tracking on a <b>backlog per instance</b> metric = number of messages in the queue (ApproximateNumberOfMessages) divided by the number of running instances. Looking only at the total message count is not enough, because it ignores how many instances are processing. Target value = acceptable latency divided by the average time to process one message.</p>
<div class="flow"><span>Producer</span><span>SQS queue</span><span>CloudWatch: backlog per instance</span><span>Worker Auto Scaling group</span></div>

<h3>Decoupling: let each tier scale on its own</h3>
<p>When the web tier calls the processing tier directly (synchronously), a slow processing tier slows the whole system, and the two tiers must scale together. Put a <b>queue</b> in between:</p>
<ul>
<li>The web tier writes a message and responds to the user immediately.</li>
<li>The queue <b>buffers</b> traffic spikes without losing requests.</li>
<li>Workers scale on queue depth, independently of the web tier; they can use Spot.</li>
</ul>
<table><tr><th>Pattern</th><th>Service</th><th>Characteristics</th></tr>
<tr><td><b>Queue</b> (one message, processed by one consumer)</td><td>Amazon SQS</td><td>Consumers pull; standard: nearly unlimited throughput, at-least-once; FIFO: strict ordering, exactly-once processing</td></tr>
<tr><td><b>Publish/subscribe</b> (one message, many subscribers)</td><td>Amazon SNS</td><td>Pushes to SQS, Lambda, HTTP, email, and more</td></tr>
<tr><td><b>Fan-out</b></td><td>SNS topic → multiple SQS queues</td><td>Each subsystem has its own queue and processes in parallel, independently</td></tr>
<tr><td><b>Event bus</b></td><td>Amazon EventBridge</td><td>Rule-based event routing, SaaS integrations</td></tr>
<tr><td><b>Stream</b></td><td>Amazon Kinesis Data Streams</td><td>Multiple consumers can re-read, ordering per shard (lesson 3-11)</td></tr></table>
<p>SQS FIFO without batching supports up to 300 API calls per second per API (much higher with batching and high throughput mode). The maximum SQS message size is now 1 MiB. SQS/SNS details are in Domain 2; here we focus on the <b>performance and scaling</b> angle.</p>

<h3>Scaling faster</h3>
<ul>
<li><b>Prebuilt AMIs</b> (golden AMIs) instead of lengthy installs in user data.</li>
<li><b>Warm pool</b>: a pool of pre-initialized instances (stopped, running or hibernated) next to the Auto Scaling group; when it needs to scale out, the group draws from the warm pool instead of launching from scratch.</li>
<li><b>Scheduled/predictive scaling</b> to have capacity ready before peak hours.</li>
<li><b>Instance warmup</b> and health check grace period set correctly, so new instances are not counted in metrics or marked "unhealthy" before they are ready.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"The application takes 10 minutes to start, and load spikes suddenly at 9 AM every morning": plain target tracking will always be late. The right answer is scheduled scaling (known time), predictive scaling (recurring cycle) or a warm pool, not "lower the CPU threshold to 20%".</p>
</div>

<h3>AWS Auto Scaling and Application Auto Scaling</h3>
<p><b>Amazon EC2 Auto Scaling</b> handles only EC2 Auto Scaling groups. Other services scale through <b>Application Auto Scaling</b>: ECS service task count, DynamoDB capacity, number of Aurora Replicas, Lambda provisioned concurrency, and more.</p>
<p><b>AWS Auto Scaling</b> (scaling plans) is a central place to configure scaling for multiple resources of an application: EC2 Auto Scaling groups, ECS services, Spot Fleets, DynamoDB tables and indexes, Aurora Replicas. The question asks for "one place to manage scaling for multiple resource types" → AWS Auto Scaling.</p>

<h3>Scaling serverless and container tiers</h3>
<p>Lambda scales automatically with the number of requests within its concurrency limit; SQS → Lambda (event source mapping) is a serverless worker pattern with no scaling to manage. An ECS service scales its task count with target tracking (CPU, memory, ALBRequestCountPerTarget); with Fargate you do not have to scale the underlying cluster of machines.</p>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>On October 20, cake orders jump 15 times. Previously the web tier called the invoice printing service directly, so the whole site hung. Minh changed it: orders are published to an SNS topic and fanned out to three SQS queues (invoicing, kitchen, delivery). Each worker group scales on the backlog per instance of its own queue. The web tier uses target tracking on ALBRequestCountPerTarget, plus scheduled scaling that adds capacity from 6 AM on holidays.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"keep average CPU at 50%" → <b>target tracking</b>.</li>
<li>"known traffic spike every Monday 8 AM" → <b>scheduled scaling</b>; "recurring daily pattern, long boot time" → <b>predictive scaling</b>.</li>
<li>"workers process messages from SQS; scale based on demand" → scale on <b>queue depth / backlog per instance</b>.</li>
<li>"components scale independently", "absorb spikes", "loosely coupled" → <b>SQS</b> in between.</li>
<li>"one event, multiple independent consumers" → <b>SNS fan-out to SQS</b>.</li>
<li>"reduce scale-out latency for slow-booting instances" → <b>warm pool</b>.</li>
</ul></div>
`,summary:["Scaling out requires a stateless application; keep sessions in ElastiCache/DynamoDB.","Target tracking is the default choice; step when you need tiered responses; scheduled when you know the time; predictive when load repeats in cycles.","The scaling metric must change in proportion to the number of instances: average CPU, ALBRequestCountPerTarget, backlog per instance for SQS workers.","Put SQS between tiers to buffer load and let each tier scale independently; use SNS fan-out to multiple SQS queues when several systems receive the same event.","Warm pools, golden AMIs and scheduled scaling shorten scale-out time; the default cooldown for simple scaling is 300 seconds.","AWS Auto Scaling (scaling plans) manages scaling for EC2 Auto Scaling groups, ECS, Spot Fleet, DynamoDB and Aurora Replicas in one place."],terms:[["horizontal scaling","scale out: add instances"],["vertical scaling","scale up: switch to a larger instance"],["target tracking scaling","keeps a metric near a target value"],["step scaling","scales in steps based on how far a threshold is breached"],["scheduled scaling","scales on a predefined schedule"],["predictive scaling","forecasts load from history and scales in advance"],["backlog per instance","waiting messages divided by the number of instances"],["warm pool","pool of pre-initialized instances waiting for scale-out"],["decoupling","separating components with queues/events"],["publish/subscribe","publish–subscribe model (SNS)"],["fan-out","one message delivered to multiple destinations"]]};
L.course["3-7"]={title:"High-performing relational databases: Amazon RDS, Amazon Aurora, read replicas, RDS Proxy",goals:["Distinguish Multi-AZ (availability) from read replicas (read scaling) and configure replicas to meet requirements","Plan RDS capacity: instance class, storage type, Provisioned IOPS","Choose between RDS, Aurora, Aurora Serverless and Aurora Global Database","Solve the too-many-connections problem with RDS Proxy","Choose engines and tools for homogeneous and heterogeneous migrations"],html:`
<h3>Start from the access pattern</h3>
<p>The first question when designing a database: is the workload <b>read-intensive</b> or <b>write-intensive</b>?</p>
<table><tr><th>Symptom</th><th>Remedy</th></tr>
<tr><td>Read-heavy, reporting queries slow down transactions</td><td>Read replicas; caching (lesson 3-8)</td></tr>
<tr><td>The same query repeated over and over</td><td>Cache with ElastiCache</td></tr>
<tr><td>Write-heavy, I/O bottleneck</td><td>Larger instance class, io2 Block Express/gp3 storage with more IOPS; or Aurora; or move to DynamoDB if the data model allows</td></tr>
<tr><td>Too many short-lived connections (Lambda)</td><td>RDS Proxy</td></tr>
<tr><td>Intermittent load, sometimes almost idle</td><td>Aurora Serverless v2</td></tr></table>
<p>Note: read replicas <b>do nothing for writes</b>. Relational databases scale writes mainly by scaling up.</p>

<h3>Amazon RDS: engines and capacity planning</h3>
<p>Amazon RDS supports six engines: <b>IBM Db2, MariaDB, Microsoft SQL Server, MySQL, Oracle Database, PostgreSQL</b>. AWS handles patching, backups and failover; you choose:</p>
<ul>
<li><b>DB instance class</b>: general purpose (M), memory optimized (R, X) for databases that need lots of memory, burstable (T) for dev/test.</li>
<li><b>Storage</b>: General Purpose SSD (<b>gp3</b>, baseline 3,000 IOPS and 125 MiB/s; gp2 is the previous generation) or Provisioned IOPS SSD (<b>io2 Block Express</b>, up to 256,000 IOPS; io1 is the previous generation). Magnetic storage is deprecated and no longer available for new instances.</li>
<li><b>Storage autoscaling</b>: RDS automatically increases storage when free space drops to 10% or less, with no downtime. Use it when you cannot predict data growth.</li>
</ul>
<p>The question says "I/O-intensive OLTP, consistent low latency" → Provisioned IOPS. The question says "cost-effective, moderate" → gp3.</p>

<h3>How Multi-AZ differs from read replicas</h3>
<table><tr><th></th><th>Multi-AZ DB instance</th><th>Read replica</th><th>Multi-AZ DB cluster</th></tr>
<tr><td>Purpose</td><td>High availability</td><td>Read scaling, cross-Region DR</td><td>Both</td></tr>
<tr><td>Replication</td><td>Synchronous to one standby</td><td><b>Asynchronous</b></td><td>Semi-synchronous to two readers</td></tr>
<tr><td>Readable copy?</td><td><b>No</b>: the standby does not serve reads</td><td>Yes</td><td>Yes (2 readers in 2 other AZs)</td></tr>
<tr><td>Automatic failover</td><td>Yes</td><td>No (manual promotion)</td><td>Yes</td></tr></table>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Enable Multi-AZ to reduce read load" is wrong for a Multi-AZ DB instance, because the standby cannot be read. To reduce read load: read replicas (or a Multi-AZ DB cluster, or Aurora). Conversely, read replicas are not an automatic HA solution.</p>
</div>

<h3>Configuring read replicas</h3>
<ul>
<li>Replication is <b>asynchronous</b>, so there is <b>replica lag</b>: applications reading from replicas must accept data that is a few seconds behind (eventual consistency). Transactions that must read right after writing should read from the primary.</li>
<li>Current quota: <b>15 read replicas per primary</b>.</li>
<li>Each replica has its own endpoint; the application must distribute reads itself (or use Route 53 weighted records, an RDS Proxy reader endpoint). RDS does not add or remove replicas automatically.</li>
<li><b>Cross-Region read replicas</b>: bring read data close to users in another Region and serve as a DR option.</li>
<li>A replica can be <b>promoted</b> to a standalone database.</li>
<li>Point reporting/BI tools at a replica so they do not affect transactions on the primary.</li>
</ul>

<h3>Amazon Aurora: different from RDS at the storage layer</h3>
<p><b>Amazon Aurora</b> is <b>MySQL- and PostgreSQL-compatible</b> but uses its own distributed storage layer: <b>six copies of the data across three AZs</b>, with a volume that grows automatically (up to 256 TiB with recent engine versions). AWS states up to 6 times the throughput of standard MySQL and PostgreSQL on comparable hardware.</p>
<ul>
<li>Up to <b>15 Aurora Replicas</b> <b>share</b> the volume with the primary, so lag is usually under 100 milliseconds, and the replicas are also failover targets.</li>
<li>The <b>cluster endpoint</b> (writer) for writes; the <b>reader endpoint</b> load-balances connections across the replicas; a <b>custom endpoint</b> groups a set of instances (for example, large replicas dedicated to reporting).</li>
<li><b>Aurora Auto Scaling</b> adds and removes Aurora Replicas based on load.</li>
<li><b>Parallel query</b> (Aurora MySQL) speeds up analytical queries on transactional data.</li>
</ul>
<div class="box idea"><b>🧠 In plain terms</b>
<p>An RDS read replica is like photocopying the ledger and sending it to a branch: there is a delay, and each branch keeps its own copy. Aurora Replicas are like several clerks all reading <i>one</i> ledger placed in the middle of the room: almost no delay, and any of them can step in to take over the bookkeeping.</p>
</div>

<h3>Aurora Serverless v2 and Aurora Global Database</h3>
<p><b>Amazon Aurora Serverless (v2)</b> automatically scales capacity up and down with load, measured in <b>ACUs</b> (Aurora capacity units; each ACU is about 2 GiB of memory with corresponding CPU and networking). The documentation currently states a capacity range of <b>0 to 384 ACUs</b> depending on the version; newer versions can automatically pause to 0 ACUs when there are no connections. Use it for <b>intermittent, unpredictable, dev/test, or new applications</b>, or multi-tenant workloads.</p>
<p><b>Aurora Global Database</b>: one primary cluster in one Region and up to <b>10 secondary clusters</b> in other Regions, replicated at the storage layer with lag usually under one second. Global users read in their nearest Region; if the primary Region has an outage, a secondary can be promoted to primary. This is the answer for "low-latency global reads" and "cross-Region DR with low RPO/RTO" for relational databases.</p>

<h3>RDS Proxy: connection pooling</h3>
<p>Every database connection consumes memory and CPU. Serverless applications (thousands of concurrent Lambda functions) or applications that constantly open and close connections can easily exhaust database connections ("too many connections"). <b>Amazon RDS Proxy</b> sits in between and <b>pools and shares connections</b>, so the application can scale without overloading the database. The proxy also preserves application connections during failover, reducing failover time by up to 66% with Multi-AZ, and supports IAM authentication and retrieving passwords from Secrets Manager. It supports Aurora, RDS for MySQL, MariaDB, PostgreSQL and SQL Server.</p>

<h3>Choosing an engine and migrating databases</h3>
<table><tr><th>Situation</th><th>Choice</th></tr>
<tr><td>The application uses MySQL/PostgreSQL and wants higher performance and HA with few code changes</td><td>Aurora (compatible)</td></tr>
<tr><td>A commercial application requires Oracle or SQL Server</td><td>RDS for Oracle / SQL Server (keep the engine)</td></tr>
<tr><td>Want to eliminate commercial license costs</td><td>Move to Aurora PostgreSQL/MySQL (heterogeneous)</td></tr>
<tr><td>Need OS access or features RDS does not support</td><td>Self-managed database on EC2 (or RDS Custom)</td></tr></table>
<p><b>Homogeneous migration</b> (same engine, for example MySQL → RDS for MySQL): use the engine's native tools or <b>AWS DMS</b>. <b>Heterogeneous migration</b> (different engine, for example Oracle → Aurora PostgreSQL): first <b>convert the schema</b> with the <b>AWS Schema Conversion Tool (AWS SCT)</b> or DMS Schema Conversion, then use <b>AWS DMS</b> to move the data. DMS continuously replicates changes (ongoing replication), so the migration can be done with very short downtime.</p>
<div class="flow"><span>Oracle on premises</span><span>AWS SCT: convert schema</span><span>AWS DMS: full load + change replication</span><span>Aurora PostgreSQL</span></div>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's order database runs on RDS for MySQL. The end-of-day revenue report slows down the ordering page. Step one, Minh creates a read replica and points the BI tool at it. As the business grows, he moves to Aurora MySQL: the application writes through the cluster endpoint and reads through the reader endpoint, and Aurora Auto Scaling adds replicas during holidays. The payment-processing Lambda functions connect through RDS Proxy. When BanhNgon enters the Japanese market, Aurora Global Database lets Tokyo customers read locally.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"offload read traffic / reporting queries" → <b>read replica</b> (Aurora: reader endpoint).</li>
<li>"standby", "automatic failover", "high availability" → <b>Multi-AZ</b>.</li>
<li>"too many connections", "Lambda functions connect to RDS" → <b>RDS Proxy</b>.</li>
<li>"unpredictable / intermittent workload", "scale capacity automatically" → <b>Aurora Serverless v2</b>.</li>
<li>"global users, low-latency reads, relational, cross-Region DR" → <b>Aurora Global Database</b>.</li>
<li>"Oracle to PostgreSQL" → <b>AWS SCT + AWS DMS</b>; same engine → <b>DMS</b> alone is enough.</li>
</ul></div>
`,summary:["Multi-AZ DB instance for high availability, with a standby that cannot be read; read replicas for read scaling, with asynchronous replication and therefore lag.","RDS: up to 15 read replicas per primary, cross-Region supported, can be promoted; the application distributes reads itself.","Aurora: six copies across three AZs, up to 15 replicas sharing storage with lag usually under 100 ms, and a reader endpoint that load-balances connections.","Aurora Serverless v2 scales automatically in ACUs for intermittent load; Aurora Global Database has up to 10 secondary clusters with lag usually under one second.","RDS Proxy pools connections for Lambda and applications with many short-lived connections, and also reduces failover time.","RDS storage: gp3 for general purpose, io2 Block Express for consistently high IOPS; enable storage autoscaling when capacity is hard to predict.","Migrating between engines needs AWS SCT (schema conversion) + AWS DMS (data movement, change replication)."],terms:[["read replica","read-only copy with asynchronous replication"],["replica lag","how far a replica's data is behind"],["read-intensive","read-heavy workload"],["write-intensive","write-heavy workload"],["reader endpoint","Aurora endpoint that load-balances read connections"],["connection pooling","gathering and sharing database connections"],["Aurora capacity unit (ACU)","capacity unit of Aurora Serverless"],["Provisioned IOPS","fixed IOPS provisioned for storage"],["homogeneous migration","migration to the same engine"],["heterogeneous migration","migration to a different engine, requires schema conversion"],["storage autoscaling","RDS automatically increases storage capacity"]]};
L.course["3-8"]={title:"NoSQL, caching and purpose-built databases: DynamoDB, ElastiCache and other options",goals:["Choose between relational and non-relational databases based on the data model and access pattern","Plan DynamoDB capacity: RCU/WCU, on-demand, partition key, indexes","Integrate caching with the right strategy: lazy loading, write-through, TTL; DAX and ElastiCache","Identify purpose-built databases: DocumentDB, Keyspaces, Neptune, Redshift, OpenSearch"],html:`
<h3>Relational or non-relational?</h3>
<table><tr><th></th><th>Relational (RDS, Aurora)</th><th>Non-relational (DynamoDB…)</th></tr>
<tr><td>Model</td><td>Tables with a fixed schema, JOINs, complex transactions</td><td>Key-value, document, graph, wide-column; flexible schema</td></tr>
<tr><td>Scaling</td><td>Mainly scale up; reads scale out with replicas</td><td>Horizontal scale-out, almost unlimited</td></tr>
<tr><td>Good for</td><td>Ad-hoc queries, complex relationships, ERP, finance</td><td>Known access patterns, very high traffic, consistently low latency</td></tr></table>
<p>Exam signals: "complex joins", "existing SQL application" → relational. "key-value", "millions of requests per second", "single-digit millisecond", "serverless", "schema changes frequently" → DynamoDB.</p>

<h3>Amazon DynamoDB: capacity</h3>
<p>DynamoDB is serverless NoSQL with <b>single-digit millisecond</b> latency at any scale. The maximum item size is <b>400 KB</b> (for larger data: store it in S3 and keep a pointer in DynamoDB).</p>
<table><tr><th>Capacity mode</th><th>Billing</th><th>Use when</th></tr>
<tr><td><b>On-demand</b></td><td>Pay per request, no capacity planning</td><td>New, intermittent, unpredictable load; you do not want to manage capacity</td></tr>
<tr><td><b>Provisioned</b> (+ auto scaling)</td><td>Set RCU/WCU; cheaper when load is steady and predictable</td><td>Steady load or load that rises and falls gradually</td></tr></table>
<ul>
<li><b>1 RCU</b> = 1 strongly consistent read per second (or 2 eventually consistent reads) for an item up to <b>4 KB</b>.</li>
<li><b>1 WCU</b> = 1 write per second for an item up to <b>1 KB</b>.</li>
</ul>
<p>Example: 100 strongly consistent reads per second of 8 KB items → 100 × (8 ÷ 4) = 200 RCU; if eventually consistent reads are acceptable, only 100 RCU are needed.</p>

<h3>DynamoDB: partition key and indexes</h3>
<p>DynamoDB distributes data by <b>partition key</b>. A key with <b>many distinct values accessed evenly</b> (user ID, order ID) spreads the load. A key with few values (status, date) creates a <b>hot partition</b>: it is throttled even though total capacity is left over.</p>
<ul>
<li><b>Global secondary index (GSI)</b>: a partition key and sort key different from the base table; can be created at any time; up to 20 GSIs per table by default. Use it to query by other attributes instead of a Scan.</li>
<li><b>Local secondary index (LSI)</b>: same partition key, different sort key; <b>can only be created when the table is created</b>; up to 5.</li>
<li><b>Query</b> (by key) is fast and cheap; <b>Scan</b> reads the whole table: slow and capacity-hungry. When you see "Scan" in a performance question, the answer is usually to add a GSI.</li>
</ul>
<p>Related features: <b>TTL</b> automatically deletes expired items (sessions, logs); <b>DynamoDB Streams</b> records changes for 24 hours to trigger Lambda; <b>global tables</b> replicate <b>multi-Region, multi-active</b> (writable in every Region) for global users.</p>

<h3>Why caching</h3>
<p>A cache keeps frequently used results in memory to answer in a few milliseconds or microseconds, while <b>reducing read load</b> on the database. It fits best when data is read often, changes rarely, and is expensive to compute (aggregate queries, leaderboards, product pages).</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>A cache is like a sticky note on the counter: questions customers ask all the time ("what cakes do you have today?") are written down in advance, so nobody has to run to the kitchen to ask every time. The only problem: when the menu changes, you have to remember to update the note.</p>
</div>

<h3>Caching strategies</h3>
<table><tr><th>Strategy</th><th>How it works</th><th>Pros</th><th>Cons</th></tr>
<tr><td><b>Lazy loading</b> (cache-aside)</td><td>Read the cache first; on a miss, read the database and then write to the cache</td><td>Only caches data that is actually requested; still works if the cache fails</td><td>Misses are slow; data can be stale</td></tr>
<tr><td><b>Write-through</b></td><td>Every database write also writes the cache</td><td>Cache is always fresh</td><td>Slower writes; caches data nobody reads; new nodes are missing data</td></tr>
<tr><td><b>TTL</b></td><td>Set an expiration time on keys</td><td>Limits staleness, cleans up unused data</td><td>You must choose a sensible TTL</td></tr></table>
<p>In practice all three are often combined: lazy loading + write-through for important data + TTL as a safety net.</p>

<h3>Amazon ElastiCache and DAX</h3>
<p><b>Amazon ElastiCache</b> supports the <b>Valkey, Memcached and Redis OSS</b> engines, with both a serverless option and self-designed node clusters.</p>
<table><tr><th></th><th>Valkey / Redis OSS</th><th>Memcached</th></tr>
<tr><td>Data types</td><td>Rich: lists, sets, sorted sets, hashes…</td><td>Simple key-value</td></tr>
<tr><td>Replication, failover (Multi-AZ)</td><td>Yes</td><td>No</td></tr>
<tr><td>Backup/restore, pub/sub</td><td>Yes</td><td>No pub/sub; no replication</td></tr>
<tr><td>Multithreaded</td><td>—</td><td>Yes: makes use of multi-core nodes</td></tr>
<tr><td>Use when</td><td>Durable session store, leaderboards (sorted sets), queues, HA needed</td><td>The simplest cache, scaled horizontally by adding nodes</td></tr></table>
<p><b>Global Datastore</b> (Valkey/Redis OSS) replicates the cache to read-only clusters in other Regions.</p>
<p><b>DynamoDB Accelerator (DAX)</b> is an in-memory cache that is <b>compatible with the DynamoDB API</b>: almost no code changes, and it brings read latency from milliseconds down to <b>microseconds</b>. DAX serves eventually consistent reads; it does not suit applications that need strongly consistent reads.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>DAX is only for DynamoDB. The cache for RDS/Aurora is ElastiCache (which requires application code changes). And if the question needs "microsecond latency for DynamoDB reads with minimal code changes", it is DAX, not ElastiCache.</p>
</div>

<h3>Purpose-built databases</h3>
<table><tr><th>Need</th><th>Service</th><th>Keywords</th></tr>
<tr><td>JSON documents, MongoDB-compatible</td><td><b>Amazon DocumentDB</b></td><td>"MongoDB workloads", keep existing drivers and code</td></tr>
<tr><td>Wide-column, Apache Cassandra-compatible</td><td><b>Amazon Keyspaces</b></td><td>"Cassandra", "CQL", serverless</td></tr>
<tr><td>Graph: multi-level relationships</td><td><b>Amazon Neptune</b></td><td>Social networks, recommendations, fraud detection; Gremlin, openCypher, SPARQL</td></tr>
<tr><td>Data warehouse, OLAP analytics</td><td><b>Amazon Redshift</b></td><td>Petabytes, complex aggregate queries, BI</td></tr>
<tr><td>Full-text search, log analytics</td><td><b>Amazon OpenSearch Service</b></td><td>Full-text search, log analytics, dashboards</td></tr>
<tr><td>In-memory key-value/sessions</td><td><b>ElastiCache</b></td><td>Sub-millisecond, session store</td></tr></table>
<p><b>Amazon Redshift</b> is a managed, petabyte-scale data warehouse. Key performance points: <b>Redshift Spectrum</b> queries files in S3 without loading them into tables; <b>Concurrency Scaling</b> automatically adds capacity when many queries run concurrently; <b>Redshift Serverless</b> needs no cluster configuration. Do not use Redshift as a transactional (OLTP) database, and do not run heavy analytical reports on an OLTP database.</p>

<h3>Where to place databases: Regions and AZs</h3>
<ul>
<li>Place the database <b>in the same Region, close to the application tier</b>, in private subnets dedicated to the data tier.</li>
<li>Users on several continents who need fast reads: <b>Aurora Global Database</b>, <b>DynamoDB global tables</b>, cross-Region read replicas, ElastiCache Global Datastore.</li>
<li>Need writes in multiple Regions: <b>DynamoDB global tables</b> (multi-active).</li>
</ul>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>Customers' shopping carts and login sessions live in DynamoDB on-demand (keyed by customer ID, TTL of 7 days). The "Today's top 10 best-selling cakes" page used to cost a heavy aggregate query on Aurora for every view; Minh put the result in ElastiCache with a sorted set and a 60-second TTL. The "customers who bought this cake also bought…" feature uses Neptune. Multi-year revenue reports run on Redshift, with older data read from S3 through Redshift Spectrum.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"key-value", "serverless", "single-digit millisecond at any scale" → <b>DynamoDB</b>; "unpredictable traffic" → <b>on-demand</b>.</li>
<li>"microsecond read latency for DynamoDB" → <b>DAX</b>.</li>
<li>"reduce database load for repeated read queries" → <b>ElastiCache</b>; "leaderboard", "session store with failover" → <b>Valkey/Redis OSS</b>.</li>
<li>"throttling on one partition", "hot key" → redesign the <b>partition key</b> to have many values.</li>
<li>"query by a non-key attribute without Scan" → <b>GSI</b>.</li>
<li>"MongoDB" → <b>DocumentDB</b>; "Cassandra" → <b>Keyspaces</b>; "graph/relationships" → <b>Neptune</b>; "data warehouse/OLAP" → <b>Redshift</b>.</li>
</ul></div>
`,summary:["Relational for JOINs and complex transactions; DynamoDB for large-scale key-value, single-digit millisecond latency, items up to 400 KB.","1 RCU = 1 strongly consistent read/second (or 2 eventually consistent) for items up to 4 KB; 1 WCU = 1 write/second for items up to 1 KB; on-demand for unpredictable load.","A partition key with many values and even access avoids hot partitions; GSIs query by other attributes; LSIs can only be created with the table.","Lazy loading caches only on a miss (can be stale); write-through keeps the cache always fresh; TTL limits staleness.","ElastiCache: Valkey/Redis OSS when you need rich data structures, replication and failover; Memcached for a simple multithreaded cache. DAX is a microsecond cache just for DynamoDB.","Purpose-built: DocumentDB (MongoDB), Keyspaces (Cassandra), Neptune (graph), Redshift (data warehouse), OpenSearch (search, logs).","Global: DynamoDB global tables (multi-active), Aurora Global Database, Global Datastore."],terms:[["non-relational (NoSQL)","not relational"],["read capacity unit (RCU)","DynamoDB read capacity unit"],["write capacity unit (WCU)","DynamoDB write capacity unit"],["on-demand capacity mode","pay per request, no provisioning"],["partition key","DynamoDB key that determines the partition"],["hot partition","partition receiving a disproportionate share of load"],["global secondary index (GSI)","index with keys different from the base table"],["lazy loading","loading the cache on a miss"],["write-through","writing to the cache at the same time as the database"],["time to live (TTL)","lifetime of data"],["in-memory","stored in RAM"],["data warehouse","analytical data store (OLAP)"]]};

L.course["3-9"]={title:"High-performing network architectures: VPC design, load balancing, CloudFront and Global Accelerator",goals:["Design a multi-tier VPC: subnets, routing and enough IP address space for future growth","Choose the right load balancer (ALB, NLB, GWLB) and load balancing strategy","Distinguish Amazon CloudFront from AWS Global Accelerator and Route 53 routing policies","Place resources in the right location (subnet, AZ, Region, edge) to meet performance requirements"],html:`
<h3>IP address design for a VPC</h3>
<ul>
<li>A VPC's IPv4 CIDR ranges from <b>/16</b> (65,536 addresses) to <b>/28</b> (16 addresses). When you run out of space, associate a <b>secondary CIDR</b>.</li>
<li>Each subnet lives entirely in <b>one AZ</b>. AWS reserves <b>5 addresses</b> in every subnet (the first 4 and the last 1): a /28 subnet has only 11 usable addresses.</li>
<li>Pick CIDRs that <b>do not overlap</b> with your on-premises network and other VPCs: VPC peering cannot be created between VPCs with matching or overlapping CIDRs, and Transit Gateway/VPN cannot route them either.</li>
<li>Leave room for the future: Lambda ENIs, EKS pods, interface endpoints and load balancers all consume IP addresses in the subnet.</li>
</ul>
<div class="box trap"><b>⚠️ Common trap</b>
<p>Auto Scaling "fails to launch instances" even though quota remains: the subnet may have <b>run out of IP addresses</b>. A subnet cannot be resized; the fix is to add a new subnet (or a secondary CIDR) and add it to the Auto Scaling group.</p>
</div>

<h3>Multi-tier architecture</h3>
<table><tr><th>Tier</th><th>Subnet</th><th>Outbound route</th><th>Contains</th></tr>
<tr><td>Public</td><td>Public, one per AZ</td><td>0.0.0.0/0 → internet gateway</td><td>Internet-facing ALB/NLB, NAT gateway</td></tr>
<tr><td>Application</td><td>Private</td><td>0.0.0.0/0 → NAT gateway</td><td>EC2, ECS tasks, Lambda</td></tr>
<tr><td>Data</td><td>Private (isolated)</td><td>No route to the internet</td><td>RDS, Aurora, ElastiCache</td></tr></table>
<p>Security groups are <b>stateful</b>, attached at the instance level, and can reference other security groups (the data tier allows only the app tier's security group). Network ACLs are <b>stateless</b>, work at the subnet level and support both allow and deny rules.</p>
<p>A <b>NAT gateway</b> supports 5 Gbps and scales automatically up to 100 Gbps. A zonal NAT gateway lives in one AZ: place <b>one NAT gateway per AZ</b> so that a failure in one AZ does not cut off outbound access for another, and to avoid cross-AZ data transfer charges. (The documentation now also describes a <i>regional NAT gateway</i> that expands across AZs automatically.) For IPv6, use an <b>egress-only internet gateway</b> for outbound traffic.</p>
<p>Access to S3 and DynamoDB from private subnets should go through a <b>gateway endpoint</b> (free) instead of a NAT gateway: faster and cheaper (lesson 3-10).</p>

<h3>Three types of load balancer</h3>
<table><tr><th></th><th>Application Load Balancer</th><th>Network Load Balancer</th><th>Gateway Load Balancer</th></tr>
<tr><td>OSI layer</td><td>7 (HTTP/HTTPS, gRPC, WebSocket)</td><td>4 (TCP, UDP, TLS)</td><td>3 (all IP packets, GENEVE on port 6081)</td></tr>
<tr><td>Routes by</td><td>Path, host, header, method, query string, source IP</td><td>Port/protocol</td><td>—</td></tr>
<tr><td>Targets</td><td>Instances, IPs, Lambda, containers</td><td>Instances, IPs, ALB</td><td>Virtual appliances (firewalls, IDS/IPS)</td></tr>
<tr><td>Strengths</td><td>Microservices, smart routing, authentication, WAF</td><td>Millions of requests per second, ultra-low latency, a <b>static IP</b> per AZ (Elastic IPs supported)</td><td>Transparently inserts third-party traffic inspection appliances</td></tr></table>
<div class="box idea"><b>🧠 In plain terms</b>
<p>An ALB is a receptionist who reads each letter and forwards it to the right department. An NLB is a high-speed conveyor belt: it never opens the letter, it just looks at the address and moves it along very fast. A GWLB is a security screening station that every package must pass through.</p>
</div>

<h3>Load balancing strategies</h3>
<ul>
<li><b>ALB algorithms</b>: round robin (default); <b>least outstanding requests</b> sends each request to the least busy target, a good fit when request processing times vary widely; weighted random.</li>
<li><b>Cross-zone load balancing</b>: always on at the load balancer level for ALB; <b>off by default</b> for NLB and GWLB. When targets are spread unevenly across AZs and cross-zone is off, targets in the AZ with fewer instances get overloaded.</li>
<li><b>Sticky sessions</b> (cookies) keep a user on one target: handy for applications that keep session state locally, but they skew the load and get in the way of scale-in. Better to move session state to ElastiCache/DynamoDB.</li>
<li>ALB <b>weighted target groups</b> split a percentage of traffic to a new version (blue/green, canary).</li>
<li><b>Health checks</b> send traffic only to healthy targets; <b>connection draining</b> (deregistration delay) lets in-flight requests finish during scale-in.</li>
</ul>
<p>Quick pick: HTTP/HTTPS, URL-based routing, containers with many services → <b>ALB</b>. TCP/UDP, gaming, IoT, a static IP for partners to allowlist, extreme performance, or fronting a PrivateLink service → <b>NLB</b>. Third-party firewalls → <b>GWLB</b>.</p>

<h3>Amazon CloudFront: caching at the edge</h3>
<p><b>CloudFront</b> is a CDN: it delivers content through a global network of <b>edge locations</b>, caches static content and also accelerates dynamic content (optimized connections back to the origin). The origin can be an S3 bucket or any HTTP server (ALB, EC2, on-premises).</p>
<ul>
<li><b>Cache behaviors</b> by path: <code>/static/*</code> with a long TTL, <code>/api/*</code> not cached.</li>
<li>Raise the <b>cache hit ratio</b>: include in the cache key only the headers/cookies/query strings you really need.</li>
<li><b>Origin Shield</b>: adds an extra caching layer in front of the origin to reduce origin load.</li>
<li><b>Origin group</b>: fails over automatically to a secondary origin when the primary fails.</li>
<li>Run code at the edge with CloudFront Functions or Lambda@Edge.</li>
</ul>

<h3>AWS Global Accelerator: a fast path for TCP/UDP</h3>
<p><b>Global Accelerator</b> provides <b>two static anycast IPv4 addresses</b> announced from the AWS edge network. Users enter the AWS network at the nearest edge location and then travel over the <b>AWS global network</b> to endpoints (ALB, NLB, EC2, Elastic IP) in one or more Regions. If an endpoint fails, traffic is shifted almost instantly to a healthy endpoint, without depending on DNS caching.</p>
<table><tr><th></th><th>CloudFront</th><th>Global Accelerator</th></tr>
<tr><td>Mechanism</td><td>Caches content at the edge</td><td>No caching; optimizes the network path to the application</td></tr>
<tr><td>Protocols</td><td>HTTP/HTTPS</td><td>Any TCP and UDP</td></tr>
<tr><td>Addressing</td><td>Domain name, changing IPs</td><td>2 fixed static IPs</td></tr>
<tr><td>Best for</td><td>Websites, images, video, cacheable APIs</td><td>Gaming, VoIP, IoT, non-cacheable APIs, static IP requirements, fast multi-Region failover</td></tr></table>

<h3>Route 53: routing at the DNS layer</h3>
<table><tr><th>Routing policy</th><th>Use when</th></tr>
<tr><td><b>Latency</b></td><td>The application runs in several Regions; send users to the Region with the lowest latency</td></tr>
<tr><td><b>Geolocation</b></td><td>Based on the user's location: country-specific content, compliance</td></tr>
<tr><td><b>Geoproximity</b></td><td>Based on resource location, with the option to shift (bias) the area served</td></tr>
<tr><td><b>Weighted</b></td><td>Split by ratio: testing a new version</td></tr>
<tr><td><b>Failover</b></td><td>Active-passive</td></tr>
<tr><td><b>Multivalue answer</b></td><td>Returns up to 8 healthy records at random</td></tr></table>
<p>Latency routing chooses by <i>latency</i>, geolocation chooses by <i>geographic location</i>: the two do not always match.</p>

<h3>Where to place resources</h3>
<ul>
<li>Components that talk to each other a lot: <b>the same AZ</b> (or a cluster placement group) for low latency and no cross-AZ charges; but high availability needs <b>multiple AZs</b>: weigh this against what the question asks.</li>
<li>Users concentrated in one country: pick the Region closest to them. Global users: static content through CloudFront; a multi-Region application with Route 53 latency routing or Global Accelerator.</li>
<li>Users in a city with no Region who need single-digit millisecond latency: Local Zones.</li>
</ul>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>BanhNgon's VPC uses CIDR 10.20.0.0/16, split into three tiers across three AZs, with each app subnet a /20 so there are enough IPs for containers. The ALB routes <code>/api/orders/*</code> and <code>/api/menu/*</code> to two different ECS services. Cake photos are served through CloudFront. The in-store POS system, however, uses plain TCP connections, and the partner bank requires IP allowlisting: Minh uses an NLB with Elastic IPs, and adds Global Accelerator when expanding to the Tokyo Region.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"path-based / host-based routing", "HTTP", "microservices" → <b>ALB</b>.</li>
<li>"static IP", "TCP/UDP", "millions of requests per second", "ultra-low latency" → <b>NLB</b>.</li>
<li>"third-party virtual firewall appliances", "inspect all traffic" → <b>Gateway Load Balancer</b>.</li>
<li>"cache static content globally" → <b>CloudFront</b>; "non-HTTP", "UDP gaming", "two static IPs", "fast regional failover" → <b>Global Accelerator</b>.</li>
<li>"route users to the Region with lowest latency" → <b>Route 53 latency routing</b>.</li>
<li>"private subnets need outbound internet" → a <b>NAT gateway</b> in each AZ.</li>
</ul></div>
`,summary:["VPC CIDRs range from /16 to /28; each subnet belongs to one AZ and has 5 reserved addresses; choose non-overlapping CIDRs and leave room to grow.","Three tiers: public (ALB, NAT gateway), private app, private data; one NAT gateway per AZ, scaling up to 100 Gbps.","ALB (layer 7) routes by content; NLB (layer 4) for TCP/UDP, static IPs and extreme performance; GWLB (layer 3) for virtual security appliances.","Cross-zone: always on for ALB, off by default for NLB/GWLB; use least outstanding requests when processing times vary; avoid relying on sticky sessions.","CloudFront caches HTTP content at the edge; Global Accelerator provides 2 static anycast IPs, optimizes the path for TCP/UDP and fails over quickly between Regions.","Route 53 latency routing sends users to the Region with the lowest latency; geolocation routes by user location."],terms:[["subnet tier","subnet layer (public, app, data)"],["CIDR block","IP address range of a VPC/subnet"],["NAT gateway","gateway that lets private subnets reach the internet"],["path-based routing","routing by URL path (ALB)"],["cross-zone load balancing","load balancing across AZs"],["sticky sessions","keeping a user on the same target"],["least outstanding requests","send to the least busy target"],["edge location","CloudFront point of presence close to users"],["cache hit ratio","share of requests served from cache"],["anycast static IP","static IP announced from many edge locations"],["latency-based routing","DNS routing by latency"]]};
L.course["3-10"]={title:"Hybrid and multi-VPC connectivity: VPN, Direct Connect, PrivateLink, Transit Gateway",goals:["Compare AWS Site-to-Site VPN, AWS Client VPN and AWS Direct Connect on bandwidth, consistency and time to deploy","Design hybrid connectivity that is both fast and resilient","Choose between VPC peering, AWS Transit Gateway and AWS PrivateLink when connecting many VPCs","Use gateway endpoints and interface endpoints to reach AWS services without going over the internet"],html:`
<h3>Three ways to connect on-premises to AWS</h3>
<table><tr><th></th><th>Site-to-Site VPN</th><th>Direct Connect</th><th>Client VPN</th></tr>
<tr><td>Connects</td><td>Corporate network ↔ VPC</td><td>Corporate network ↔ AWS</td><td>Individual user devices ↔ VPC</td></tr>
<tr><td>Transport</td><td>IPsec, usually over the internet</td><td>Private line, not through an internet service provider</td><td>TLS (OpenVPN) over the internet</td></tr>
<tr><td>Bandwidth</td><td>Up to 1.25 Gbps per tunnel</td><td>Dedicated: 1, 10, 100, 400 Gbps; hosted: 50 Mbps–25 Gbps</td><td>Depends on the user's connection</td></tr>
<tr><td>Consistency</td><td>Depends on the internet</td><td>Stable, consistent latency</td><td>Depends on the internet</td></tr>
<tr><td>Time to get it</td><td>Fast (works as soon as it is configured)</td><td>Long (a physical line must be installed/leased)</td><td>Fast</td></tr>
<tr><td>Encryption</td><td>Built in (IPsec)</td><td><b>Not encrypted by default</b></td><td>Built in</td></tr></table>
<div class="box idea"><b>🧠 In plain terms</b>
<p>A VPN is an armored car on public roads: safe and available right away, but stuck when there is traffic. Direct Connect is leasing your own private lane: fast and steady, but you have to wait for the road to be built and, by default, the cars are not armored.</p>
</div>

<h3>AWS Site-to-Site VPN</h3>
<ul>
<li>Each VPN connection has <b>two tunnels</b> for redundancy, terminating on a virtual private gateway (one VPC) or a Transit Gateway (many VPCs).</li>
<li>A standard tunnel supports up to <b>1.25 Gbps</b>. Need more: attach the VPN to a <b>Transit Gateway</b> and use <b>ECMP</b> to aggregate multiple tunnels (requires BGP dynamic routing). The documentation now also describes Large Bandwidth Tunnels of up to 5 Gbps for Transit Gateway/Cloud WAN attachments.</li>
<li><b>Accelerated Site-to-Site VPN</b> uses Global Accelerator to bring traffic onto the AWS network at the nearest edge location, reducing the impact of the internet; it is supported only for VPNs attached to a Transit Gateway.</li>
</ul>

<h3>AWS Direct Connect</h3>
<ul>
<li><b>Dedicated connection</b>: your own physical port at 1, 10, 100 or 400 Gbps. <b>Hosted connection</b>: through a partner, from 50 Mbps to 25 Gbps.</li>
<li><b>Virtual interface (VIF)</b>: a <i>private</i> VIF reaches a VPC using private IPs; a <i>public</i> VIF reaches AWS public services (S3…); a <i>transit</i> VIF reaches a Transit Gateway through a Direct Connect gateway.</li>
<li><b>Direct Connect gateway</b>: a global resource that lets one connection reach VPCs in many Regions.</li>
<li>A <b>LAG</b> bundles several dedicated connections of the same speed into one logical link.</li>
<li><b>Encryption</b>: run Site-to-Site VPN over Direct Connect (IPsec) or use MACsec.</li>
</ul>
<p><b>Resiliency</b>: the highest level is separate connections terminating on different devices in <b>more than one Direct Connect location</b>. A common cost-effective pattern on the exam: <b>Direct Connect as the primary path, Site-to-Site VPN as the backup</b>.</p>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Need connectivity this week" → VPN, because Direct Connect takes time to provision. "Need steady throughput, consistent latency, large daily data transfers" → Direct Connect. "Need encryption over Direct Connect" → add a VPN or MACsec; Direct Connect by itself is not encrypted.</p>
</div>

<h3>AWS Client VPN</h3>
<p><b>Client VPN</b> is a per-user VPN (for remote employees): fully managed, uses an OpenVPN-based client and scales automatically with the number of connected users. Users can reach resources in the VPC and also the on-premises network connected to that VPC. Do not confuse it with Site-to-Site VPN (which connects a whole office network).</p>

<h3>Connecting many VPCs: peering or Transit Gateway</h3>
<table><tr><th></th><th>VPC peering</th><th>AWS Transit Gateway</th></tr>
<tr><td>Model</td><td>Pairs of VPCs</td><td>Hub-and-spoke: every VPC, VPN and Direct Connect attaches to one hub</td></tr>
<tr><td>Transitive routing</td><td><b>No</b>: A–B and B–C does not let A reach C</td><td>Yes, controlled by Transit Gateway route tables</td></tr>
<tr><td>Scale</td><td>A few VPCs; a full mesh of n VPCs needs n(n−1)/2 connections</td><td>Very many VPCs; inter-Region peering between Transit Gateways</td></tr>
<tr><td>Cost</td><td>No hourly charge for the connection</td><td>Charged per attachment and per data processed</td></tr></table>
<p>When the question says "the number of VPCs will grow quickly", "centralized management", "on-premises must reach every VPC", "simplify routing" → <b>Transit Gateway</b>. Two or three VPCs with fixed connections at the lowest cost → <b>VPC peering</b>. Sharing a VPC's subnets with multiple accounts (VPC sharing through AWS RAM) is another way to reduce the number of VPCs.</p>

<h3>AWS PrivateLink and VPC endpoints</h3>
<p><b>AWS PrivateLink</b> provides private connectivity from a VPC to a service as if the service were inside the VPC, with no internet gateway, NAT or public IPs needed.</p>
<table><tr><th>Type</th><th>Services</th><th>How it works</th><th>Cost</th></tr>
<tr><td><b>Gateway endpoint</b></td><td>Only <b>Amazon S3 and DynamoDB</b></td><td>Adds a route (prefix list) to the route table</td><td>Free</td></tr>
<tr><td><b>Interface endpoint</b> (PrivateLink)</td><td>Most AWS services, your own services or partner services</td><td>ENI with a private IP in the subnet; reachable from on-premises over VPN/Direct Connect</td><td>Per hour and per GB</td></tr></table>
<p>Use PrivateLink to <b>expose a service</b> (behind an NLB, as an endpoint service) to hundreds of VPCs/customers without opening the whole network as peering does, and <b>without worrying about overlapping CIDRs</b>. Rule of thumb: to connect <i>network to network</i> → peering/Transit Gateway; to share <i>one service</i> → PrivateLink.</p>

<h3>Future-proof networking: design to scale</h3>
<ul>
<li>Plan non-overlapping CIDRs for every VPC, every Region and on-premises from the start.</li>
<li>Use Transit Gateway as the hub; a Direct Connect gateway + transit VIF lets one Direct Connect link serve many VPCs in many Regions.</li>
<li>Hybrid bandwidth: increase it with LAG (Direct Connect) or ECMP (VPN on Transit Gateway).</li>
<li>Expose shared services (a shared services VPC) through PrivateLink or Transit Gateway.</li>
</ul>

<h3>Quick selection table</h3>
<table><tr><th>Requirement</th><th>Choose</th></tr>
<tr><td>Encrypted hybrid connectivity, available quickly, low cost</td><td>Site-to-Site VPN</td></tr>
<tr><td>High bandwidth, stable, consistent latency</td><td>Direct Connect (+VPN as backup)</td></tr>
<tr><td>Remote employees into the VPC</td><td>Client VPN</td></tr>
<tr><td>EC2 in a private subnet reads S3, not over the internet, cheapest</td><td>Gateway endpoint</td></tr>
<tr><td>Call other AWS service APIs (SQS, KMS, ECR…) privately</td><td>Interface endpoint</td></tr>
<tr><td>Offer a SaaS service privately to customer VPCs</td><td>PrivateLink (NLB + endpoint service)</td></tr>
<tr><td>Dozens of VPCs + on-premises</td><td>Transit Gateway</td></tr></table>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>The central bakery factory pushes 2 TB of oven sensor data to AWS every night, and the on-premises ERP system calls internal APIs constantly. Minh sets up a 1 Gbps Direct Connect as the primary path and a Site-to-Site VPN as backup, both into a Transit Gateway that the 12 VPCs of the product teams also attach to. The customer loyalty points service is exposed to delivery partners through PrivateLink: partners see exactly one endpoint and none of BanhNgon's network.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"consistent network performance", "dedicated", "large data transfers" → <b>Direct Connect</b>.</li>
<li>"quickly", "encrypted over the internet", "low cost" → <b>Site-to-Site VPN</b>; "backup for Direct Connect" → VPN.</li>
<li>"remote employees" → <b>Client VPN</b>.</li>
<li>"many VPCs", "transitive", "central hub" → <b>Transit Gateway</b>.</li>
<li>"expose a service privately to other VPCs/accounts", "overlapping CIDRs" → <b>PrivateLink</b>.</li>
<li>"private access to S3/DynamoDB at no additional cost" → <b>gateway endpoint</b>.</li>
</ul></div>
`,summary:["Site-to-Site VPN: IPsec, two tunnels, up to 1.25 Gbps per tunnel, quick to deploy; increase bandwidth with ECMP on Transit Gateway.","Direct Connect: private line, dedicated 1/10/100/400 Gbps, hosted 50 Mbps–25 Gbps; consistent, but not encrypted by default and takes time to provision.","Common pattern: Direct Connect primary + VPN backup; maximum resiliency is multiple connections at multiple locations.","VPC peering is not transitive and suits a few VPCs; Transit Gateway is the hub for many VPCs and on-premises.","Gateway endpoints (free) are only for S3 and DynamoDB; interface endpoints (PrivateLink) cover most other services and your own services.","PrivateLink shares one service without opening the whole network and is not affected by overlapping CIDRs."],terms:[["Site-to-Site VPN","IPsec VPN connecting a corporate network to a VPC"],["dedicated connection","Direct Connect connection with its own physical port"],["hosted connection","Direct Connect connection provided through a partner"],["virtual interface (VIF)","virtual interface on Direct Connect"],["Direct Connect gateway","global gateway connecting one link to many Regions"],["transitive routing","routing through an intermediate network"],["hub-and-spoke","hub-and-spoke model (Transit Gateway)"],["gateway endpoint","VPC endpoint for S3 and DynamoDB via the route table"],["interface endpoint","ENI-based VPC endpoint (PrivateLink)"],["ECMP","equal-cost multipath routing to aggregate bandwidth"],["consistent network performance","stable, predictable network performance"]]};
L.course["3-11"]={title:"Data ingestion and transformation: Kinesis, Firehose, Glue, Athena, Lake Formation, data lakes",goals:["Choose an ingestion pattern by frequency: real-time, near real-time, batch","Distinguish Kinesis Data Streams, Amazon Data Firehose, Managed Service for Apache Flink and Amazon MSK","Transform data with AWS Glue, including converting .csv to .parquet","Build and secure a data lake on S3 with the Glue Data Catalog and AWS Lake Formation","Choose analytics and visualization services: Athena, Redshift, EMR, OpenSearch, Amazon Quick"],html:`
<h3>Frequency drives the architecture</h3>
<table><tr><th>Ingestion pattern</th><th>Latency</th><th>Services</th></tr>
<tr><td><b>Real-time streaming</b></td><td>Sub-second to a few seconds</td><td>Kinesis Data Streams, Amazon MSK (+ Lambda, Managed Service for Apache Flink)</td></tr>
<tr><td><b>Near real-time</b></td><td>A few seconds to a few minutes</td><td>Amazon Data Firehose</td></tr>
<tr><td>Scheduled <b>batch</b></td><td>Hours, days</td><td>AWS Glue jobs, DataSync, AWS DMS, Transfer Family, S3 uploads</td></tr>
<tr><td><b>One-time, large volume</b></td><td>Days, weeks</td><td>DataSync, Snow Family (lesson 3-4)</td></tr></table>
<p>When reading a question, underline three things: <b>frequency</b> (real-time or nightly), <b>size/rate</b> (how many MB per second, how many TB), and <b>who consumes it</b> (one storage destination or many applications).</p>

<h3>Amazon Kinesis Data Streams</h3>
<p><b>Kinesis Data Streams</b> captures and stores streams of records in real time; the time from write to read is typically under 1 second. Multiple consumer applications read the same stream and can <b>replay</b> data within the retention period.</p>
<ul>
<li>A stream is made up of <b>shards</b>. Each shard: writes up to <b>1 MB/second or 1,000 records/second</b>, reads up to <b>2 MB/second</b>. Ordering is preserved within each shard (by partition key).</li>
<li><b>Capacity mode</b>: <i>on-demand</i> scales automatically with no shard math; <i>provisioned</i> means you choose the number of shards.</li>
<li><b>Retention</b>: <b>24 hours</b> by default, extendable up to <b>365 days</b>.</li>
<li><b>Enhanced fan-out</b>: each consumer gets its own up to 2 MB/second per shard; use it when many consumers read at once and need low latency.</li>
<li>Consumers: Lambda (event source mapping), KCL applications on EC2/containers, Managed Service for Apache Flink, Firehose.</li>
</ul>
<p>A <code>ProvisionedThroughputExceeded</code> error on writes → add shards (or switch to on-demand) and choose an evenly distributed partition key.</p>
<div class="box idea"><b>🧠 In plain terms</b>
<p>Kinesis Data Streams is a conveyor-belt sushi bar: dishes (records) keep moving, many diners (consumers) take from the same belt, and dishes stay on the belt for a while so latecomers can still grab them. SQS is like a ticket queue: each number is handled by exactly one staff member and then discarded.</p>
</div>

<h3>Amazon Data Firehose</h3>
<p><b>Amazon Data Firehose</b> (formerly commonly called Kinesis Data Firehose) is a fully managed service that <b>delivers</b> streaming data to destinations: no consumer applications to write, no shards to manage. Destinations: <b>Amazon S3, Amazon Redshift, Amazon OpenSearch Service, Splunk, Apache Iceberg tables, HTTP endpoints</b> and several partners.</p>
<ul>
<li><b>Buffers</b> by size or time (0–900 seconds for the main destinations) and then writes in batches → near real-time.</li>
<li><b>Transforms</b> records with Lambda before delivery.</li>
<li><b>Record format conversion</b>: converts JSON to <b>Apache Parquet or ORC</b> before writing to S3, using a schema in the Glue Data Catalog.</li>
<li>Compression, encryption, and dynamic partitioning by keys in the data.</li>
</ul>
<table><tr><th></th><th>Kinesis Data Streams</th><th>Amazon Data Firehose</th></tr>
<tr><td>Role</td><td>Stores data for many consumers to process</td><td>Delivers to storage/analytics destinations</td></tr>
<tr><td>Latency</td><td>Real-time</td><td>Near real-time (buffered)</td></tr>
<tr><td>Replay</td><td>Yes</td><td>No</td></tr>
<tr><td>Operations</td><td>Choose mode/shards, write consumers</td><td>Almost none</td></tr></table>
<div class="box trap"><b>⚠️ Common trap</b>
<p>"Load clickstream data into S3 with the least operational overhead" → Firehose. "Several applications must process the same data within a few hundred milliseconds and be able to replay it" → Kinesis Data Streams. The two often work together: Streams ingests, and Firehose reads from Streams and delivers to S3.</p>
</div>

<h3>Stream processing: Flink, MSK, Kinesis Video Streams</h3>
<ul>
<li><b>Amazon Managed Service for Apache Flink</b> (formerly Kinesis Data Analytics): runs Apache Flink applications (Java, Scala, Python, SQL) for time-windowed stream analytics, anomaly detection and continuous aggregation.</li>
<li><b>Amazon MSK</b>: managed Apache Kafka. Choose it when the question mentions <b>Kafka</b> or existing Kafka applications must stay unchanged; MSK Serverless requires no capacity management.</li>
<li><b>Amazon Kinesis Video Streams</b>: ingests live video from cameras/devices into AWS for playback, analytics and ML. A <i>video</i> stream → this service, not Data Streams.</li>
</ul>

<h3>AWS Glue: serverless ETL and format conversion</h3>
<p><b>AWS Glue</b> is a serverless data integration service.</p>
<ul>
<li><b>Glue Data Catalog</b>: a central metadata repository (databases, tables, schemas, partitions) shared by Athena, Redshift Spectrum and EMR.</li>
<li><b>Crawler</b>: scans data (S3, JDBC), infers the schema and writes tables to the Data Catalog.</li>
<li><b>ETL job</b> (Spark or Python shell): reads, transforms, writes. The classic use case: <b>convert .csv/JSON to .parquet</b>, compress and partition by date.</li>
<li><b>Job bookmark</b>: remembers already-processed data so the next run processes only new data.</li>
<li>Glue streaming ETL reads from Kinesis/Kafka; <b>Glue DataBrew</b> offers visual, no-code data preparation.</li>
</ul>
<p><b>Why Parquet?</b> Parquet and ORC are <b>columnar</b> formats: queries read only the columns they need, and compression is better. With Athena (billed by the amount of data scanned), converting CSV to Parquet + partitioning is both <b>faster</b> and <b>cheaper</b>.</p>
<div class="flow"><span>Raw CSV in S3</span><span>Glue crawler → Data Catalog</span><span>Glue ETL job → Parquet, partitioned by date</span><span>Athena / Redshift Spectrum / Amazon Quick</span></div>

<h3>Query and processing: Athena, Redshift, EMR, OpenSearch</h3>
<table><tr><th>Service</th><th>Choose when</th></tr>
<tr><td><b>Amazon Athena</b></td><td>Ad hoc SQL directly on S3, serverless, pay per query; federated queries to other sources</td></tr>
<tr><td><b>Amazon Redshift</b></td><td>Data warehouse for complex BI, many users, repeated queries; load with parallel COPY from S3; streaming ingestion from Kinesis/MSK; Spectrum reads S3</td></tr>
<tr><td><b>Amazon EMR</b></td><td>Need Spark/Hadoop/Hive, cluster control, very large processing with existing code; EMR Serverless if you do not want to manage clusters</td></tr>
<tr><td><b>AWS Glue</b></td><td>Serverless ETL with the least operational overhead</td></tr>
<tr><td><b>Amazon OpenSearch Service</b></td><td>Search, near real-time log analytics, operational dashboards</td></tr>
<tr><td><b>AWS Lambda</b></td><td>Lightweight event-driven transformations (a new file in S3, records from a stream)</td></tr></table>
<p>Optimizing Athena: <b>partition</b> the data, use a <b>columnar format</b>, <b>compress</b>, and avoid too many small files.</p>

<h3>Data lakes and AWS Lake Formation</h3>
<p>A <b>data lake</b> is a central repository on <b>Amazon S3</b> holding both raw and processed data in any format, separating storage from compute. It is usually divided into zones: raw → cleaned/curated → analytics.</p>
<p><b>AWS Lake Formation</b> helps you build, govern and <b>secure</b> a data lake centrally: instead of writing separate bucket policies and IAM policies for each service, you grant database-style permissions (GRANT) on tables in the Data Catalog, down to the <b>column, row and cell</b> level (column-, row-, cell-level), use <b>LF-Tags</b> for tag-based access control, and share across accounts. These permissions are enforced consistently in Athena, Redshift Spectrum, EMR, Glue and Amazon Quick.</p>
<p>Data lake security also includes: SSE-KMS encryption, Block Public Access, VPC endpoints for S3, and CloudTrail logging of access.</p>

<h3>Visualization: Amazon Quick</h3>
<p><b>Amazon Quick</b> is the name used in the current exam guide; it is the BI service formerly called <b>Amazon QuickSight</b> (AWS documentation now calls it AWS Quick, with the dashboard feature named Quick Sight). It is serverless and builds interactive dashboards from Athena, Redshift, RDS, S3, OpenSearch…; its in-memory <b>SPICE</b> engine keeps dashboards fast without querying the source every time; it supports row-level security and embedding dashboards in applications. When the question says "business users", "interactive dashboards", "visualize" → Amazon Quick. Operational dashboards on logs → OpenSearch Dashboards.</p>
<p><b>AWS Data Exchange</b>: find, subscribe to and use third-party data (market, weather…) delivered straight into S3/Redshift.</p>

<h3>Securing ingestion points</h3>
<ul>
<li>Producers in a VPC send to Kinesis/Firehose through an <b>interface VPC endpoint</b> (PrivateLink), with no internet gateway or NAT needed.</li>
<li>Encrypt in transit with TLS; encrypt at rest with <b>server-side encryption using KMS</b> for Kinesis Data Streams, Firehose and S3.</li>
<li>Least-privilege IAM roles for each producer/consumer; external devices send through API Gateway or Transfer Family instead of being given long-term keys.</li>
</ul>

<div class="box example"><b>🍰 Example: BanhNgon</b>
<p>Every view and cake order in the app generates an event. The app sends it to Kinesis Data Streams (on-demand). A Lambda function reads the stream to update "trending cakes" within seconds; Firehose reads the same stream, converts JSON to Parquet and writes to S3 by date. Every night a Glue job merges and cleans the data. The marketing team queries with Athena and views dashboards in Amazon Quick; Lake Formation hides the customer phone number column from everyone except the customer care team.</p>
</div>

<div class="box exam"><b>🎯 What the exam asks</b><ul>
<li>"real-time", "multiple consumers", "replay", "ordered by key" → <b>Kinesis Data Streams</b>.</li>
<li>"deliver streaming data to S3/Redshift/OpenSearch", "near real-time", "no code / least operational overhead" → <b>Amazon Data Firehose</b>.</li>
<li>"Apache Kafka" → <b>Amazon MSK</b>; "Apache Flink / windowed analytics on streams" → <b>Managed Service for Apache Flink</b>.</li>
<li>"convert .csv to .parquet", "serverless ETL", "discover schema" → <b>AWS Glue</b> (job, crawler).</li>
<li>"ad hoc SQL on S3", "serverless", "no infrastructure" → <b>Athena</b>.</li>
<li>"fine-grained (column/row-level) access to the data lake" → <b>Lake Formation</b>.</li>
<li>"dashboards for business users" → <b>Amazon Quick</b>.</li>
</ul></div>
`,summary:["Choose by frequency: real-time → Kinesis Data Streams/MSK; near real-time → Amazon Data Firehose; batch → Glue, DataSync, DMS.","Kinesis Data Streams: each shard writes 1 MB/second or 1,000 records/second and reads 2 MB/second; 24-hour retention by default, up to 365 days; multiple consumers and replay.","Firehose delivers data to S3, Redshift, OpenSearch, Splunk… with buffering, Lambda transformation and JSON-to-Parquet/ORC conversion.","Glue: crawlers infer schemas into the Data Catalog, serverless ETL jobs convert CSV to Parquet, job bookmarks process only new data.","Athena runs serverless SQL on S3; partitioning, columnar formats and compression make queries faster and cheaper.","Lake Formation centralizes data lake permissions down to column, row and cell level; Amazon Quick (formerly QuickSight) for dashboards.","Secure ingestion: interface VPC endpoints, TLS, KMS encryption, least-privilege IAM roles."],terms:[["data ingestion","bringing data into the platform"],["near real-time","close to real time (a few seconds to a few minutes)"],["shard","capacity unit of Kinesis Data Streams"],["enhanced fan-out","dedicated read throughput for each consumer"],["buffering","grouping data into batches before delivery"],["ETL","extract, transform, load"],["crawler","Glue scanner that infers schemas"],["Data Catalog","Glue's central metadata repository"],["columnar format","column-oriented storage format (Parquet, ORC)"],["data lake","repository of raw and processed data on S3"],["fine-grained access control","permissions down to column/row level"],["ad hoc query","on-the-spot, unplanned query"]]};

})();

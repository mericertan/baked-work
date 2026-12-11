using Baked.Architecture;
using Baked.Domain.Configuration;
using Baked.Ui;
using Sample;

Bake.New
    .Monolith(
        business: c => c.DomainAssemblies(typeof(HelloWorld).Assembly),
        options: o =>
        {
            o.Database(c => c.Sqlite("Sample.db"));
            o.Cors(c => c.AspNetCore(["http://localhost:3000"]));
            o.Communication(c => c.Http());
            o.Theme(c => c.Default(
                index: r => r.Index("Eğitim Yönetimi", "pi pi-graduation-cap"),
                routes:
                [
                    r => r.Root<HelloWorld, SimplePage>("/hello-world", "pi pi-home"),
                    r => r.Root("/classes", "Sınıflar", "pi pi-building")
                        with { Page = p => p.Implemented() },
                    r => r.Root("/teachers", "Öğretmenler", "pi pi-users")
                        with { Page = p => p.Implemented() },
                    r => r.Root("/students", "Öğrenciler", "pi pi-user")
                        with { Page = p => p.Implemented() },
                    r => r.Root("/assignments", "Eşleştirmeler", "pi pi-sitemap")
                        with { Page = p => p.Implemented() }
                ],
                configure: configurator =>
                    configurator.Domain.ConfigureConventions(conventions =>
                    {
                        conventions.AddMethodComponent<Text>(
                            when: c => c.Method.DefaultOverload.ReturnType.Is<string>(),
                            where: cc => cc.Path.EndsWith("data-panel", "content"));

                        conventions.EditMethodComponent<Text>(
                            when: c => c.Method.DefaultOverload.ReturnType.Is<string>(),
                            component: (t, c, cc) =>
                                t.Data = c.Method.GenerateSchema<RemoteData>(cc.Drill("data")),
                            order: Order.At.Min);
                    })));
        }

    )
    .Run();

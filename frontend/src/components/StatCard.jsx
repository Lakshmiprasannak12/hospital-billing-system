function StatCard({ title, value, icon, color }) {
    return (
        <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex
                            justify-content-between
                            align-items-center">
                <div>
                    <p className="text-secondary mb-2">
                        {title}
                    </p>
                    <h3 className={`mb-0 text-${color}`}>
                        {value}
                    </h3>
                </div>
                <div className={`fs-2 text-${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
export default StatCard;